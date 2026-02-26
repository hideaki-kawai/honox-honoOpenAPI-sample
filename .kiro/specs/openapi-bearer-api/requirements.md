# Requirements Document

## Introduction
hono-openapi を用いた OpenAPI 準拠 API エンドポイントと Bearer トークン認証ミドルウェアを `app/apis/` に実装し、`app/server.ts` で HonoX アプリと統合する。

## 共通制約

### API 実装パターン
- API の構成は `docs/hono-sample-index.ts` を参考にする。主なパターン：
  - hono-openapi の `openAPIRouteHandler` による OpenAPI JSON 生成
  - `@hono/swagger-ui` の `swaggerUI` による Swagger UI 提供
  - ルートグループ別のミドルウェア適用（`app.use` でパスパターン指定）
  - `.route()` チェーンによるルート登録と `export const routes` による HonoRPC 型エクスポート
  - `export type AppType = typeof routes` による RPC クライアント用型定義

## Requirements

### Requirement 1: OpenAPI 準拠 API エンドポイント
**Objective:** 外部連携先企業の開発者として、OpenAPI 仕様に準拠した API ドキュメントとエンドポイントを利用したい。API 仕様を正確に把握してクライアント実装を行うため。

#### Acceptance Criteria
1. The API shall hono-openapi と @hono/standard-validator を用いて OpenAPI 仕様に準拠したエンドポイントを提供する
2. The API shall Zod v4 によるリクエスト・レスポンスのバリデーションスキーマを定義する
3. The API shall GET メソッドのエンドポイントを少なくとも1つ提供する（データ取得用）
4. The API shall POST メソッドのエンドポイントを少なくとも1つ提供する（データ作成用）
5. The API shall `openAPIRouteHandler` を用いて OpenAPI JSON スキーマを取得できるエンドポイントを提供する
6. The API shall `@hono/swagger-ui` の `swaggerUI` を用いて OpenAPI ドキュメント UI を閲覧できるエンドポイントを提供する
7. The API shall `.route()` チェーンでルートを登録し、`export type AppType = typeof routes` で HonoRPC 用の型を公開する

### Requirement 2: Bearer トークン認証
**Objective:** API 管理者として、Bearer トークンによる認証ミドルウェアで API を保護したい。未認証のアクセスから API を守るため。

#### Acceptance Criteria
1. The API shall Bearer トークン認証ミドルウェアを API エンドポイントに `app.use` のパスパターン指定で適用する
2. When 有効な Bearer トークンがリクエストヘッダーに含まれている場合、the API shall リクエストを処理して正常なレスポンスを返す
3. If Bearer トークンが未指定または無効な場合、the API shall 401 Unauthorized レスポンスを返す
4. The API shall 認証トークンを定数として定義する（PoC 用途のため）

### Requirement 3: サーバー統合
**Objective:** 開発者として、フロントエンド（HonoX）と API（Hono）を単一のサーバーエントリポイントで統合したい。1つの Cloudflare Workers ワーカーとしてデプロイするため。

#### Acceptance Criteria
1. The サーバー shall app/server.ts で HonoX アプリと API ルートを統合する
2. The サーバー shall API エンドポイントを専用のパスプレフィックス配下にマウントする
3. The サーバー shall フロントエンドルート（HonoX）と API ルート（Hono）が競合せずに共存する
