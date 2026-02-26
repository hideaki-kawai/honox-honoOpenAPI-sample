# Research & Design Decisions

## Summary
- **Feature**: `openapi-bearer-api`
- **Discovery Scope**: New Feature（API レイヤー新規構築）
- **Key Findings**:
  - hono-openapi は `describeRoute` + `resolver` + `validator` の3つのミドルウェアで OpenAPI 仕様を自動生成する
  - Zod v4（4.3.x）は Standard Schema に対応し、hono-openapi と直接統合可能。`hono-openapi` からの import で `validator` を使用
  - HonoX の `createApp()` が返す Hono インスタンスに `.route()` で API アプリをマウントすることで統合可能
  - Hono 組み込みの `bearerAuth` ミドルウェア（`hono/bearer-auth`）で定数トークン認証を簡単に実装可能

## Research Log

### hono-openapi ルート定義パターン
- **Context**: OpenAPI 準拠 API エンドポイントの定義方法
- **Sources Consulted**: https://honohub.dev/docs/openapi, https://honohub.dev/docs/openapi/zod, https://github.com/rhinobase/hono-openapi
- **Findings**:
  - バージョン: 1.2.0
  - import: `import { describeRoute, resolver, validator } from "hono-openapi"`
  - `describeRoute({})` — ルートの OpenAPI メタデータ（description, responses, tags 等）を定義
  - `resolver(zodSchema)` — Zod スキーマを OpenAPI JSON Schema に変換
  - `validator("query" | "json" | "param", zodSchema)` — バリデーション + OpenAPI request schema 自動追加
  - `openAPIRouteHandler(app, { documentation: {...} })` — app に登録された全ルートから OpenAPI JSON を生成
  - `@hono/standard-validator` は hono-openapi の内部で使用されるため別途 import 不要
- **Implications**: ルートごとに `describeRoute` + `validator` を組み合わせるパターン。参考コード（`docs/hono-sample-index.ts`）のパターンと一致

### Zod v4 互換性
- **Context**: 要件で Zod v4 指定
- **Sources Consulted**: https://zod.dev/v4, npm
- **Findings**:
  - 最新バージョン: 4.3.6
  - Standard Schema に対応しており、hono-openapi と直接統合可能
  - Zod v4 では `z.object({}).meta({ ref: "SchemaName" })` で再利用可能なスキーマ名を定義可能
  - インストール: `pnpm add zod`（v4 がデフォルト）
  - **Zod v4 API 変更点**（Context7 検証済み）:
    - `z.string().email()` は非推奨。`z.email()` をトップレベルで使用する
    - 同様に `z.string().uuid()` → `z.uuid()`、`z.string().url()` → `z.url()` 等
    - `z.record()` は2引数必須: `z.record(z.string(), z.string())`（1引数は不可）
    - `z.toJSONSchema(schema)` でファーストパーティ JSON Schema 変換が可能
- **Implications**: Zod v4 を直接使用。`zod-openapi` アダプターは不要（Standard Schema 経由で hono-openapi が処理）。実装時はトップレベル API（`z.email()` 等）を優先使用する

### HonoRPC 型エクスポートパターン
- **Context**: API の型を HonoRPC クライアントに公開する方法
- **Sources Consulted**: https://hono.dev/docs/guides/rpc
- **Findings**:
  - `.route()` チェーンで `const routes = app.route('/v1/xxx', xxxRoute)` のように登録
  - `export type AppType = typeof routes` でルート型をエクスポート
  - クライアント側: `import { hc } from 'hono/client'; const client = hc<AppType>(baseUrl)`
  - `client.v1.xxx.$post({ json: {...} })` のように RPC スタイルで呼び出し
- **Implications**: API アプリの `.route()` チェーンの結果から型をエクスポートする。`docs/hono-sample-index.ts` のパターンと一致

### HonoX + API 統合パターン
- **Context**: `createApp()` で作った HonoX アプリに API ルートをマウントする方法
- **Sources Consulted**: https://github.com/honojs/honox
- **Findings**:
  - `createApp()` は Hono インスタンスを返す
  - 返されたインスタンスに `.route()` で API アプリをマウント可能
  - `app.route('/api', apiApp)` のようにパスプレフィックス付きでマウント
- **Implications**: `server.ts` で `const app = createApp()` 後、API アプリを `.route()` でマウントする

### Bearer 認証ミドルウェア
- **Context**: 定数トークンによる Bearer 認証
- **Sources Consulted**: https://hono.dev/docs/middleware/builtin/bearer-auth
- **Findings**:
  - Hono 組み込みミドルウェア: `import { bearerAuth } from 'hono/bearer-auth'`
  - 基本使用: `app.use('/api/*', bearerAuth({ token: 'xxx' }))`
  - 無効トークンで 401 Unauthorized を自動返却
  - トークン形式: `/[A-Za-z0-9._~+/-]+=*/` に一致する必要あり
- **Implications**: `bearerAuth({ token: CONSTANT_TOKEN })` で PoC 用途に十分。カスタム実装不要

## Design Decisions

### Decision: API エントリポイントの配置
- **Context**: API コードを `app/apis/` に配置し `server.ts` でマウントする
- **Alternatives Considered**:
  1. `app/apis/index.ts` に API アプリ全体を定義し `server.ts` でマウント
  2. `server.ts` に直接 API ルートを定義
- **Selected Approach**: `app/apis/index.ts` に API アプリを集約
- **Rationale**: CLAUDE.md のアーキテクチャ方針（フロントエンド・バックエンド分離）に準拠。`docs/hono-sample-index.ts` のパターンと一致

### Decision: hono-openapi の validator を使用（@hono/standard-validator ではなく）
- **Context**: 要件では `@hono/standard-validator` が指定されているが、hono-openapi が独自の `validator` を提供
- **Selected Approach**: `hono-openapi` の `validator` を使用
- **Rationale**: hono-openapi の `validator` は Standard Schema ベースで、バリデーションと OpenAPI スキーマ生成を同時に行う。`@hono/standard-validator` は hono-openapi の peer dependency として内部で使用される
- **Trade-offs**: `@hono/standard-validator` は別途インストールが必要（peer dependency）

### Decision: 認証不要 API の分離
- **Context**: HonoRPC 検証用に Bearer 認証なしの API エンドポイントが必要（後続 spec: hono-rpc-island）
- **Selected Approach**: 認証必要なルートと不要なルートをパスパターンで分離
- **Rationale**: `app.use('/v1/protected/*', bearerAuth(...))` のようにパスパターンでミドルウェア適用範囲を制御。`docs/hono-sample-index.ts` のパターンと一致

## Risks & Mitigations
- hono-openapi v1.2.0 と Zod v4 の互換性 — Standard Schema 経由のため問題ない想定。ビルド時に確認
- HonoX の `createApp()` 後の `.route()` マウントが HonoX のファイルベースルーティングと競合しないか — パスプレフィックスで分離することで回避

## References
- [hono-openapi GitHub](https://github.com/rhinobase/hono-openapi) — hono-openapi ライブラリ
- [hono-openapi Zod docs](https://honohub.dev/docs/openapi/zod) — Zod 統合ドキュメント
- [Hono RPC](https://hono.dev/docs/guides/rpc) — HonoRPC ドキュメント
- [Hono Bearer Auth](https://hono.dev/docs/middleware/builtin/bearer-auth) — Bearer 認証ミドルウェア
- [Zod v4](https://zod.dev/v4) — Zod v4 リリースノート
- [HonoX GitHub](https://github.com/honojs/honox) — HonoX リポジトリ
