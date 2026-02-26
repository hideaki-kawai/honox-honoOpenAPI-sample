# Implementation Plan

- [x] 1. API 関連パッケージをインストールし、Zod v4 バリデーションスキーマを定義する
- [x] 1.1 hono-openapi、@hono/standard-validator、@hono/swagger-ui、zod をインストールする
  - `pnpm add hono-openapi @hono/standard-validator @hono/swagger-ui zod`
  - 開発サーバーでインポートエラーが出ないことを確認する
  - _Requirements: 1.1_

- [x] 1.2 ユーザーモデルの Zod v4 バリデーションスキーマを定義する
  - ユーザーエンティティ（id, name, email, createdAt）のスキーマを作成する
  - POST リクエスト用の作成スキーマ（name, email）を分離して定義する
  - GET リクエスト用のクエリパラメータスキーマ（limit, offset）を定義する
  - レスポンス用スキーマ（ユーザー単体、ユーザー配列）を定義する
  - Zod v4 のトップレベル API（`z.email()` 等）を使用する
  - _Requirements: 1.2_

- [x] 2. OpenAPI 準拠の API エンドポイントを実装する
- [x] 2.1 (P) ヘルスチェック GET エンドポイントを実装する（認証不要）
  - `describeRoute` で OpenAPI メタデータ（tags, summary, responses）を定義する
  - `{ status: "ok" }` を返すシンプルなヘルスチェックを実装する
  - 後続 spec（hono-rpc-island）で RPC 検証にも利用するエンドポイントとする

- [x] 2.2 (P) ユーザー一覧取得 GET エンドポイントを実装する（認証必要）
  - `describeRoute` + `resolver` で OpenAPI メタデータとレスポンススキーマを定義する
  - `validator("query", ...)` でクエリパラメータ（limit, offset）をバリデーションする
  - インメモリのサンプルユーザーデータを返却する
  - _Requirements: 1.1, 1.3_

- [x] 2.3 (P) ユーザー作成 POST エンドポイントを実装する（認証必要）
  - `describeRoute` + `resolver` で OpenAPI メタデータとレスポンススキーマを定義する
  - `validator("json", ...)` でリクエストボディ（name, email）をバリデーションする
  - インメモリ配列にユーザーを追加し、作成されたユーザーを 201 で返却する
  - _Requirements: 1.1, 1.4_

- [x] 3. Bearer トークン認証と API エントリポイントを構築する
- [x] 3.1 Bearer トークン認証ミドルウェアを設定し、保護対象パスに適用する
  - 定数の Bearer トークンを定義する（PoC 用途）
  - `bearerAuth` ミドルウェアを保護対象パス（`/v1/*`）に `app.use` で適用する
  - ヘルスチェック（`/health`）とドキュメント（`/docs`）は認証対象外とする
  - 有効トークンで正常レスポンス、無効・未指定で 401 を返すことを確認する
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 3.2 API エントリポイントにルート登録、OpenAPI JSON、Swagger UI を統合する
  - `.route()` チェーンで全ルート（health, users GET, users POST）を登録する
  - `openAPIRouteHandler` で OpenAPI JSON スキーマエンドポイント（`/docs/openapi.json`）を提供する
  - `swaggerUI` で Swagger UI エンドポイント（`/docs`）を提供する
  - OpenAPI ドキュメントに info, tags, securitySchemes を設定する
  - `export type AppType = typeof routes` で HonoRPC 用の型をエクスポートする
  - _Requirements: 1.5, 1.6, 1.7_

- [x] 4. server.ts で HonoX アプリと API を統合する
  - `app/server.ts` で API アプリを import し、パスプレフィックス（`/api`）付きで `.route()` マウントする
  - HonoX のフロントエンドルート（`/` 等）と API ルート（`/api/...`）が競合しないことを確認する
  - 開発サーバーで `/api/docs` にアクセスして Swagger UI が表示されることを確認する
  - 開発サーバーで `/api/health` にアクセスしてヘルスチェックが動作することを確認する
  - _Requirements: 3.1, 3.2, 3.3_
