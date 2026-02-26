# Design Document: openapi-bearer-api

## Overview

**Purpose**: hono-openapi を用いた OpenAPI 準拠 API エンドポイントと Bearer トークン認証ミドルウェアを `app/apis/` に実装し、`app/server.ts` で HonoX アプリと統合する。
**Users**: 外部連携先企業の開発者が OpenAPI ドキュメントを参照して API クライアントを実装する。開発者が HonoRPC 用の型を利用する。
**Impact**: `app/apis/` に新規 API モジュールを構築し、`app/server.ts` を拡張して API をマウントする。

### Goals
- hono-openapi + Zod v4 による OpenAPI 準拠 API エンドポイント（GET/POST）の構築
- `openAPIRouteHandler` による OpenAPI JSON スキーマ生成と Swagger UI 提供
- Bearer トークン認証ミドルウェアによる API 保護（定数トークン、PoC 用途）
- `server.ts` での HonoX + API 統合
- `.route()` チェーン + `AppType` エクスポートによる HonoRPC 型公開

### Non-Goals
- 本番向けの認証基盤（JWT、OAuth 等）
- データベース接続やデータ永続化（インメモリのサンプルデータで十分）
- フロントエンドからの API 呼び出し（後続 spec: hono-rpc-island で対応）
- CORS 設定（同一オリジンのため不要）

## Architecture

### Existing Architecture Analysis
- `app/server.ts` が `createApp()` で HonoX アプリを生成し `export default` している
- `app/apis/` ディレクトリは存在するが空（`.keep` のみ）
- `docs/hono-sample-index.ts` に参考パターンあり（ルート登録、ミドルウェア適用、型エクスポート）

### Architecture Pattern & Boundary Map

```mermaid
graph TB
    subgraph ServerTS[server.ts]
        HonoXApp[HonoX createApp]
        HonoXApp -->|.route api prefix| APIApp
    end
    subgraph APIs[app/apis]
        APIApp[API App index.ts]
        APIApp -->|bearerAuth middleware| ProtectedRoutes[Protected Routes]
        APIApp --> PublicRoutes[Public Routes]
        APIApp --> DocsRoutes[OpenAPI Docs]
        ProtectedRoutes --> UsersGet[GET users]
        ProtectedRoutes --> UsersPost[POST users]
        PublicRoutes --> HealthGet[GET health]
        DocsRoutes --> OpenAPIJSON[openapi.json]
        DocsRoutes --> SwaggerUI[Swagger UI]
    end
    subgraph Schemas[Zod v4 Schemas]
        ZodSchemas[Request/Response Schemas]
    end
    APIApp -.->|resolver + validator| ZodSchemas
```

**Architecture Integration**:
- Selected pattern: `docs/hono-sample-index.ts` に準拠したモジュール分離パターン
- Domain boundaries: API アプリ（`app/apis/`）は HonoX（`app/routes/`）から完全に独立
- Existing patterns preserved: `createApp()` + `showRoutes()` パターンを維持
- New components rationale: API 専用の Hono インスタンスを別モジュールで定義し `server.ts` でマウント
- Steering compliance: CLAUDE.md のフロントエンド・バックエンド分離方針に準拠

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Backend | Hono 4.x | API フレームワーク | 既存 |
| OpenAPI | hono-openapi 1.2.x | OpenAPI スキーマ自動生成 | 新規追加 |
| Validation | Zod 4.x | リクエスト/レスポンスのバリデーション | 新規追加 |
| OpenAPI UI | @hono/swagger-ui | Swagger UI 提供 | 新規追加 |
| Validator | @hono/standard-validator | hono-openapi の peer dependency | 新規追加 |
| Auth | hono/bearer-auth | Bearer トークン認証ミドルウェア | Hono 組み込み |
| Infrastructure | Cloudflare Workers | デプロイ先 | 既存・変更なし |

## System Flows

### API リクエスト処理フロー

```mermaid
sequenceDiagram
    participant Client
    participant ServerTS as server.ts
    participant BearerAuth as Bearer Auth MW
    participant Route as API Route
    participant Validator as hono-openapi validator
    participant Handler as Route Handler

    Client->>ServerTS: HTTP Request /api/v1/...
    ServerTS->>BearerAuth: Protected path?
    alt Protected path
        BearerAuth->>BearerAuth: Check Authorization header
        alt Invalid token
            BearerAuth-->>Client: 401 Unauthorized
        end
    end
    BearerAuth->>Route: Pass through
    Route->>Validator: Validate request body/query
    alt Validation error
        Validator-->>Client: 400 Bad Request
    end
    Validator->>Handler: Validated data
    Handler-->>Client: JSON Response
```

## Requirements Traceability

| Requirement | Summary | Components | Interfaces |
|-------------|---------|------------|------------|
| 1.1 | hono-openapi + @hono/standard-validator で OpenAPI 準拠 | APIApp, RouteModules | describeRoute + validator |
| 1.2 | Zod v4 バリデーションスキーマ | ZodSchemas | resolver |
| 1.3 | GET エンドポイント | UsersGetRoute | API Contract |
| 1.4 | POST エンドポイント | UsersPostRoute | API Contract |
| 1.5 | openAPIRouteHandler で OpenAPI JSON | APIApp | OpenAPI JSON endpoint |
| 1.6 | swaggerUI で ドキュメント UI | APIApp | Swagger UI endpoint |
| 1.7 | .route() チェーン + AppType エクスポート | APIApp | AppType |
| 2.1 | bearerAuth ミドルウェア適用 | BearerAuthMiddleware | app.use パターン |
| 2.2 | 有効トークンで正常レスポンス | BearerAuthMiddleware | — |
| 2.3 | 無効トークンで 401 | BearerAuthMiddleware | — |
| 2.4 | 定数トークン | BearerAuthMiddleware | — |
| 3.1 | server.ts で統合 | ServerIntegration | .route() マウント |
| 3.2 | API パスプレフィックス | ServerIntegration | — |
| 3.3 | HonoX と API の共存 | ServerIntegration | — |

## Components and Interfaces

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
|-----------|-------------|--------|--------------|------------------|-----------|
| APIApp | API Entry | API アプリ集約・ミドルウェア適用・ルート登録 | 1.1, 1.5, 1.6, 1.7, 2.1 | hono-openapi (P0), @hono/swagger-ui (P0) | API, State |
| ZodSchemas | Validation | リクエスト/レスポンスの Zod v4 スキーマ | 1.2 | zod v4 (P0) | — |
| HealthRoute | API Route | ヘルスチェック（認証不要） | — | hono-openapi (P0) | API |
| UsersGetRoute | API Route | ユーザー一覧取得（GET、認証必要） | 1.3 | hono-openapi (P0), ZodSchemas (P0) | API |
| UsersPostRoute | API Route | ユーザー作成（POST、認証必要） | 1.4 | hono-openapi (P0), ZodSchemas (P0) | API |
| BearerAuthMiddleware | Middleware | Bearer トークン認証 | 2.1, 2.2, 2.3, 2.4 | hono/bearer-auth (P0) | — |
| ServerIntegration | Integration | HonoX + API 統合 | 3.1, 3.2, 3.3 | HonoX createApp (P0), APIApp (P0) | — |

### API Entry Layer

#### APIApp

| Field | Detail |
|-------|--------|
| Intent | API アプリケーションのエントリポイント。ミドルウェア適用、ルート登録、OpenAPI ドキュメント生成を集約する |
| Requirements | 1.1, 1.5, 1.6, 1.7, 2.1 |

**Responsibilities & Constraints**
- `app/apis/index.ts` に Hono インスタンスを生成し API 全体を定義する
- `openAPIRouteHandler` で OpenAPI JSON スキーマエンドポイントを提供する
- `swaggerUI` で Swagger UI エンドポイントを提供する
- Bearer 認証ミドルウェアを保護対象パスに `app.use` で適用する
- `.route()` チェーンで全ルートを登録し `export type AppType = typeof routes` でエクスポートする

**Dependencies**
- Outbound: HealthRoute, UsersGetRoute, UsersPostRoute — `.route()` で登録 (P0)
- External: hono-openapi — describeRoute, resolver, openAPIRouteHandler (P0)
- External: @hono/swagger-ui — swaggerUI (P0)
- External: hono/bearer-auth — bearerAuth (P0)

**Contracts**: API [x] / State [x]

##### API Contract

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | /docs/openapi.json | OpenAPI JSON スキーマ | 不要 |
| GET | /docs | Swagger UI | 不要 |

##### State Management
- Bearer トークンは定数（`const BEARER_TOKEN = "...""`）としてモジュール内で定義
- API 内のサンプルデータはインメモリ配列で管理（PoC 用途）

**Implementation Notes**
- `docs/hono-sample-index.ts` のパターンに従い構成する
- OpenAPI ドキュメントの `info`, `tags`, `components.securitySchemes` を設定する
- `bearerAuth({ token: BEARER_TOKEN })` を `/v1/users/*` 等の保護対象パスに適用

### Validation Layer

#### ZodSchemas

| Field | Detail |
|-------|--------|
| Intent | API リクエスト/レスポンスの Zod v4 バリデーションスキーマを定義する |
| Requirements | 1.2 |

**Responsibilities & Constraints**
- ユーザーエンティティのスキーマ（id, name, email 等）を定義
- リクエストボディ（POST 用）とレスポンスのスキーマを分離
- `resolver()` で OpenAPI JSON Schema に変換可能

**Dependencies**
- External: zod v4 — スキーマ定義 (P0)

**Implementation Notes**
- `app/apis/schemas/` にスキーマファイルを配置
- PoC として簡易的なユーザーモデル（id, name, email）を定義

### API Route Layer

#### HealthRoute

| Field | Detail |
|-------|--------|
| Intent | ヘルスチェックエンドポイント（認証不要、RPC 検証にも使用可能） |
| Requirements | — (後続 spec: hono-rpc-island で RPC 検証に利用) |

**Contracts**: API [x]

##### API Contract

| Method | Endpoint | Request | Response | Errors |
|--------|----------|---------|----------|--------|
| GET | /health | — | `{ status: "ok" }` | — |

#### UsersGetRoute

| Field | Detail |
|-------|--------|
| Intent | ユーザー一覧取得エンドポイント（Bearer 認証必要） |
| Requirements | 1.3 |

**Contracts**: API [x]

##### API Contract

| Method | Endpoint | Request | Response | Errors |
|--------|----------|---------|----------|--------|
| GET | /v1/users | query: `{ limit?, offset? }` | `User[]` | 401 |

**Implementation Notes**
- `describeRoute` で OpenAPI メタデータ（description, tags, responses）を定義
- `validator("query", querySchema)` でクエリパラメータをバリデーション
- インメモリのサンプルユーザーデータを返却

#### UsersPostRoute

| Field | Detail |
|-------|--------|
| Intent | ユーザー作成エンドポイント（Bearer 認証必要） |
| Requirements | 1.4 |

**Contracts**: API [x]

##### API Contract

| Method | Endpoint | Request | Response | Errors |
|--------|----------|---------|----------|--------|
| POST | /v1/users | json: `{ name, email }` | `User` (201) | 400, 401 |

**Implementation Notes**
- `describeRoute` で OpenAPI メタデータを定義
- `validator("json", createUserSchema)` でリクエストボディをバリデーション
- インメモリ配列にユーザーを追加して返却

### Middleware Layer

#### BearerAuthMiddleware

| Field | Detail |
|-------|--------|
| Intent | Bearer トークンによる API 認証 |
| Requirements | 2.1, 2.2, 2.3, 2.4 |

**Responsibilities & Constraints**
- Hono 組み込みの `bearerAuth` ミドルウェアを使用
- 定数トークンで認証（PoC 用途）
- 保護対象パスに `app.use` で適用

**Dependencies**
- External: hono/bearer-auth — Hono 組み込み Bearer 認証 (P0)

**Implementation Notes**
- `app.use('/v1/*', bearerAuth({ token: BEARER_TOKEN }))` で保護対象パスに適用
- ヘルスチェック（`/health`）やドキュメント（`/docs`）は認証対象外

### Integration Layer

#### ServerIntegration

| Field | Detail |
|-------|--------|
| Intent | `server.ts` で HonoX アプリに API をマウントし統合する |
| Requirements | 3.1, 3.2, 3.3 |

**Responsibilities & Constraints**
- `createApp()` 後の Hono インスタンスに API アプリを `.route()` でマウント
- API パスプレフィックス（例: `/api`）で HonoX ルートと分離
- `showRoutes()` でマウント後の全ルートを確認

**Dependencies**
- Inbound: HonoX createApp — Hono インスタンス (P0)
- Outbound: APIApp — `.route()` でマウント (P0)

**Implementation Notes**
- `server.ts` で `import api from './apis'` し `app.route('/api', api)` でマウント
- HonoX のファイルベースルーティング（`/` 等）と API パス（`/api/...`）は競合しない

## Data Models

### Domain Model

PoC 用のシンプルなユーザーモデル:

```typescript
interface User {
  id: string
  name: string
  email: string
  createdAt: string
}
```

- インメモリ配列でデータ管理（永続化なし）
- ID は簡易的に生成（`crypto.randomUUID()` 等）

## Error Handling

### Error Categories and Responses

| Category | Status | Trigger | Response |
|----------|--------|---------|----------|
| Auth Error | 401 | Bearer トークン未指定・無効 | `{ message: "Unauthorized" }` |
| Validation Error | 400 | Zod バリデーション失敗 | フィールドレベルのエラー詳細 |

## Testing Strategy

### Integration Tests
- Bearer トークン付きで GET /api/v1/users が 200 を返す
- Bearer トークン付きで POST /api/v1/users が 201 を返す
- Bearer トークンなしで 401 Unauthorized を返す
- GET /api/docs/openapi.json が OpenAPI JSON スキーマを返す
- GET /api/docs が Swagger UI HTML を返す
- GET /api/health が認証なしで 200 を返す
