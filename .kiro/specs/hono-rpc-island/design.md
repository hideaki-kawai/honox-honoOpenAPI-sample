# Design Document: hono-rpc-island

## Overview

**Purpose**: HonoRPC の `hc()` クライアントを用いて、HonoX アイランドコンポーネントから型安全に API を呼び出す技術検証画面を構築する。
**Users**: 開発者が HonoRPC + アイランドアーキテクチャの通信パターンを検証する。
**Impact**: `app/routes/` に新規ページとアイランドコンポーネントを追加する。既存の API（openapi-bearer-api）とレイアウト（admin-ui-layout）に依存する。

### Goals
- `hc<AppType>()` による型安全な API 呼び出しの実装
- `$` プレフィックス付きアイランドコンポーネントでの RPC 通信デモ
- DaisyUI コンポーネントを活用した操作 UI と結果表示

### Non-Goals
- Bearer 認証付きエンドポイントの呼び出し（認証不要 API のみ対象）
- 複雑なフォームや CRUD 操作
- RPC クライアントの共有モジュール化（PoC としてコンポーネント内で直接使用）

## Architecture

### Existing Architecture Analysis
- openapi-bearer-api で `export type AppType = typeof routes` が公開される
- API は `/api` プレフィックスで server.ts にマウント済み
- `/api/health` は認証不要の GET エンドポイント
- admin-ui-layout で Drawer サイドバー付きレイアウトが全ページに適用済み
- `app/routes/$counter.tsx` にアイランドコンポーネントの既存パターンあり

### Architecture Pattern & Boundary Map

```mermaid
graph TB
    subgraph Browser[Client Browser]
        IslandComponent[$apiTest.tsx Island]
        IslandComponent -->|hc AppType| RPCClient[HonoRPC hc Client]
    end
    subgraph Server[Cloudflare Workers]
        RPCClient -->|fetch /api/health| APIApp[API App]
        APIApp --> HealthRoute[GET /health]
    end
    subgraph Types[Type Only]
        AppType[AppType from apis]
        AppType -.->|import type| IslandComponent
    end
```

**Architecture Integration**:
- Selected pattern: HonoX アイランド + HonoRPC クライアント通信パターン
- Domain boundaries: アイランドコンポーネント（クライアント側）と API（サーバー側）を HonoRPC 型で接続
- Existing patterns preserved: `$counter.tsx` のアイランドパターン、`createRoute()` + `c.render()` パターン
- New components rationale: RPC 通信デモ用のアイランドコンポーネントとルートページが必要
- Steering compliance: HonoX アイランドアーキテクチャ方針、DaisyUI 優先使用方針に準拠

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Frontend | HonoX 0.1.x + hono/jsx | SSR ページ + アイランドコンポーネント | 既存 |
| RPC Client | hono/client (hc) | 型安全 API クライアント | Hono 組み込み |
| CSS | Tailwind CSS v4 + DaisyUI v5 | UI コンポーネント | 既存（admin-ui-layout で導入済み） |
| API | openapi-bearer-api | 呼び出し先 API | 既存（別 spec で構築済み） |

## Requirements Traceability

| Requirement | Summary | Components | Interfaces |
|-------------|---------|------------|------------|
| 1.1 | hc() クライアントで API 呼び出し | ApiTestIsland | hc<AppType> |
| 1.2 | RPC スタイル呼び出し | ApiTestIsland | client.health.$get() |
| 1.3 | fetch 関数を直接使用しない | ApiTestIsland | — |
| 1.4 | TypeScript 型推論が効く | ApiTestIsland | AppType import type |
| 2.1 | `$` プレフィックスアイランドコンポーネント | ApiTestIsland | — |
| 2.2 | API 呼び出し結果を画面に表示 | ApiTestIsland | useState |
| 2.3 | Bearer 認証不要エンドポイント | ApiTestIsland | /api/health |
| 2.4 | DaisyUI レイアウト内配置 | ApiTestPage | Drawer layout |
| 2.5 | DaisyUI コンポーネント使用 | ApiTestIsland | btn, card, alert 等 |

## Components and Interfaces

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
|-----------|-------------|--------|--------------|------------------|-----------|
| ApiTestPage | Page | API テストページルート | 2.4 | ApiTestIsland (P0), admin-ui-layout (P0) | — |
| ApiTestIsland | Island | HonoRPC デモ用インタラクティブコンポーネント | 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.5 | hono/client (P0), AppType (P0), DaisyUI (P1) | State |

### Page Layer

#### ApiTestPage

| Field | Detail |
|-------|--------|
| Intent | `/api-test` パスで API テスト画面を提供する |
| Requirements | 2.4 |

**Responsibilities & Constraints**
- `app/routes/api-test.tsx` としてルートファイルを作成
- `createRoute()` + `c.render()` パターンでページを定義
- ApiTestIsland アイランドコンポーネントを埋め込む
- Drawer サイドバーレイアウト内に表示される（admin-ui-layout で自動適用）

**Dependencies**
- Outbound: ApiTestIsland — アイランドコンポーネントを埋め込み (P0)
- External: admin-ui-layout — Drawer レイアウトが自動適用 (P0)

**Implementation Notes**
- ページタイトルとヘッダーを表示し、アイランドコンポーネントを配置するだけのシンプルな構成

### Island Layer

#### ApiTestIsland

| Field | Detail |
|-------|--------|
| Intent | HonoRPC `hc()` クライアントで API を呼び出し、結果を表示するインタラクティブコンポーネント |
| Requirements | 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.5 |

**Responsibilities & Constraints**
- `app/routes/$apiTest.tsx` としてアイランドコンポーネントを作成（`$` プレフィックス）
- `hc<AppType>('/api')` で RPC クライアントを初期化
- `AppType` は `import type` でインポート（クライアントバンドルにサーバーコードを含めない）
- ボタンクリックで `/api/health` を RPC スタイル（`client.health.$get()`）で呼び出す
- レスポンスを画面に JSON 表示する
- `fetch` 関数を直接使用しない（HonoRPC 経由のみ）

**Dependencies**
- External: hono/client — `hc()` RPC クライアント (P0)
- External: AppType from openapi-bearer-api — API 型定義 (P0)
- External: hono/jsx — `useState` (P0)
- External: DaisyUI — UI コンポーネント (P1)

**Contracts**: State [x]

##### State Management
- `useState` で以下の状態を管理:
  - `result`: API レスポンスの JSON データ（初期値 `null`）
  - `loading`: API 呼び出し中の状態（初期値 `false`）
  - `error`: エラーメッセージ（初期値 `null`）

**Implementation Notes**
- DaisyUI `btn` コンポーネントで API 呼び出しボタンを配置
- DaisyUI `card` コンポーネントで結果表示エリアを構成
- ローディング中は DaisyUI `loading` インジケータを表示
- エラー時は DaisyUI `alert alert-error` でエラーメッセージを表示
- 成功時は `<pre>` + DaisyUI `mockup-code` 等でレスポンス JSON を整形表示

## Error Handling

### Error Strategy
- API 呼び出しエラー（ネットワークエラー、サーバーエラー）は `try/catch` で捕捉し `error` state に格納
- エラーメッセージを DaisyUI `alert` で表示

## Testing Strategy

### E2E/UI Tests
- `/api-test` ページが Drawer レイアウト内に表示される
- ボタンクリックで `/api/health` が呼び出され、結果が画面に表示される
- API 呼び出し中にローディング表示がされる
