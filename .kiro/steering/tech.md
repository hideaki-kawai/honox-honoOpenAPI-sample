# Technology Stack

## Architecture

フロントエンド（HonoX）とバックエンド（Hono）を分離した SSR + API アーキテクチャ。外部 API（`apis/`、OpenAPI + Bearer 認証）と内部 API（`routes/rpc/admin/`、HonoRPC + zValidator）を分離。単一の Cloudflare Workers ワーカーとしてデプロイされ、すべてのルートを同一アプリでホストする。

## Core Technologies

- **Language**: TypeScript（strict モード）
- **Framework**: HonoX 0.1.x（フロントエンド）、Hono 4.x（API）
- **Runtime**: Cloudflare Workers
- **Build**: Vite 6.x
- **Package Manager**: pnpm

## Key Libraries

- **honox** — ファイルベースルーティング・SSR・アイランドアーキテクチャ
- **hono** — 軽量 Web フレームワーク。API 側のコア
- **hono-openapi** — `describeRoute` + `resolver` + `validator` で OpenAPI 仕様を生成（外部 API 用）
- **@hono/swagger-ui** — Swagger UI をルートとして提供
- **@hono/zod-validator** — `zValidator` で内部 API のバリデーション（HonoRPC 型推論と相性が良い）
- **zod v4** — バリデーション・スキーマ定義（v4 構文: `z.email()`, `z.coerce.number()` 等）
- **@conform-to/zod** — `parseWithZod` でフロントエンドのフォームバリデーション（`@conform-to/react` は React 依存のため不可）
- **daisyui v5** — Tailwind CSS v4 プラグイン。管理画面 UI コンポーネント
- **tailwindcss v4** — ユーティリティファーストの CSS（Vite プラグインとして統合）

## Development Standards

### Type Safety
- TypeScript strict モード有効
- **`as`・`any`・`unknown` 型は絶対に使わない**
- JSX ランタイムは `hono/jsx`（React ではない）
- Cloudflare Workers の型は `@cloudflare/workers-types` で提供
- Hono の `Env` 型拡張は `app/global.d.ts` で管理
- Hono インスタンスは必ず `new Hono<Env>()` で型引数を渡す

### Hono メソッドチェーンパターン（重要）

ルートファイルは必ず `new Hono<Env>().get(...)` のメソッドチェーンで定義する。Hono の `.get()` / `.post()` 等は戻り値にルート型情報を含むため、変数に代入しないと HonoRPC の `hc<AppType>()` が `unknown` を返す。

```typescript
// OK
const route = new Hono<Env>().get('/', handler)

// NG — app の型にルート情報が残らない
const app = new Hono<Env>()
app.get('/', handler)
```

### AppType エクスポートパターン

`apis/index.ts` では `openAPIRouteHandler(api, ...)` が `api` を引数に取るため全チェーン不可。ミドルウェア・ドキュメント系は statement で登録し、API ルートだけチェーンして `routes` に入れ `AppType` を導出する。`apis/index.ts` の Hono インスタンス変数名は `api`（`server.ts` の `import api from './apis'` と一致させるため）。

```typescript
export const routes = api
  .route('/health', healthGetRoute)
  .route('/v1/tasks', tasksGetRoute)
  .route('/v1/tasks', tasksPostRoute)

export type AppType = typeof routes
```

### 内部 API パターン（AdminApiType）

内部 API（フロントエンド専用）は `app/routes/rpc/admin/index.ts` に Hono AppFile パターンで定義。`@hono/zod-validator` の `zValidator` でバリデーション（`describeRoute` は HonoRPC の型推論を壊すため使わない）。

```typescript
const app = new Hono<Env>()
  .get('/users', zValidator('query', usersQuerySchema), (c) => { ... })
  .post('/users', zValidator('json', createUserSchema), (c) => { ... })

export default app
export type AdminApiType = typeof app
```

### Code Quality
テストランナー・リンター・フォーマッターは未導入。

## Development Environment

### Required Tools
- Node.js（ESNext 対応バージョン）
- pnpm
- wrangler（Cloudflare Workers CLI）

### Common Commands
```bash
pnpm dev        # 開発サーバー起動（Vite）
pnpm build      # ビルド（クライアント→サーバーの順）
pnpm preview    # Wrangler でローカルプレビュー
pnpm deploy     # ビルド + Cloudflare Workers へデプロイ
```

## Key Technical Decisions

| 決定 | 理由 |
|---|---|
| 外部 API は `apis/` に素の Hono、内部 API は `routes/rpc/admin/` に HonoX AppFile | 外部 API は OpenAPI 必須（HonoX 非対応）、内部 API は HonoRPC 型推論が必要 |
| 内部 API に `zValidator`、外部 API に `describeRoute` | `describeRoute` は HonoRPC の型推論を壊すため、内部 API では `zValidator` を使用 |
| hono-openapi（`describeRoute`） | OpenAPI 仕様生成。ルートチェーンで型推論を維持できる |
| JSX ランタイムに `hono/jsx` | React 非依存。Hono エコシステムに統一 |
| Conform は `parseWithZod` のみ使用 | `@conform-to/react`（`useForm` 等）は React 依存のため hono/jsx では不可 |
| DaisyUI v5 + Tailwind CSS v4 | Vite プラグインとして簡潔に統合。`@plugin "daisyui"` で有効化 |
| Zod v4 | `z.email()`, `z.coerce.number()` 等の v4 構文。フロント・バックエンドでスキーマ共有 |
| シングルリポジトリ | 同一 Hono ランタイム・同一 Workers デプロイのためモノレポ不要 |
| Cloudflare Workers デプロイ | エッジ実行による低レイテンシ。Workers エコシステム（KV, R2, D1）活用 |

---
_Document standards and patterns, not every dependency_
