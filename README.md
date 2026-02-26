# HonoX + Hono + Cloudflare Workers

管理画面付きの API サーバー。HonoX（SSR）+ Hono（OpenAPI 準拠 API）+ Cloudflare Workers。

## 技術スタック

- **フロントエンド**: HonoX（SSR + アイランドアーキテクチャ）
- **バックエンド**: Hono + hono-openapi（OpenAPI スキーマ生成）
- **UI**: DaisyUI（Tailwind CSS v4 プラグイン）
- **バリデーション**: Zod v4（`z.email()` のように v4 構文を使う。`z.string().email()` は v3）
- **フォームバリデーション**: Conform（`@conform-to/zod` の `parseWithZod` のみ使用。`@conform-to/react` は React 依存のため不可）
- **デプロイ**: Cloudflare Workers
- **リポジトリ構成**: シングルリポジトリ（フロント HonoX とバック Hono が同じ Hono ランタイム上で動き、1つの Workers にデプロイされるため。モノレポにする必要はない）
- **パッケージマネージャ**: pnpm

## コマンド

```bash
pnpm dev        # 開発サーバー起動（Vite）
pnpm build      # ビルド（クライアント→サーバーの順）
pnpm preview    # Wrangler でローカルプレビュー（ビルド後に実行）
pnpm deploy     # ビルド＋Cloudflare Workers へデプロイ
```

## URL

| URL | 内容 |
|---|---|
| http://localhost:5173/ | ダッシュボード |
| http://localhost:5173/api-test | HonoRPC テスト + User 作成フォーム |
| http://localhost:5173/api/docs | Swagger UI |
| http://localhost:5173/api/docs/openapi.json | OpenAPI JSON |
| http://localhost:5173/api/health | Health Check |
| http://localhost:5173/api/v1/users | Users API（Bearer 認証必須） |

## アーキテクチャ

### ディレクトリ構成

```
app/
├── server.ts              # サーバーエントリ。createApp() + API マウント
├── client.ts              # クライアントエントリ。createClient() でアイランドをハイドレーション
├── global.d.ts            # Hono Env 型拡張（Bindings, Variables）
├── style.css              # Tailwind CSS v4 + DaisyUI エントリ
├── routes/                # フロントエンド（HonoX ファイルベースルーティング）
│   ├── _renderer.tsx      # 共通レイアウト（DaisyUI Drawer サイドバー）
│   ├── index.tsx          # ダッシュボード（/）
│   └── api-test/          # API テストページ（/api-test）
│       ├── index.tsx      # ルートページ
│       ├── $api-test.tsx  # アイランド: HonoRPC Health Check
│       └── $user-form.tsx # アイランド: Conform バリデーション付き User 作成フォーム
└── apis/                  # バックエンド（素の Hono — HonoX ではない）
    ├── index.ts           # API ルート集約 + OpenAPI + Swagger UI + AppType エクスポート
    ├── routes/            # 1 ディレクトリ = 1 リソース、1 ファイル = 1 HTTP メソッド
    │   ├── health/
    │   │   └── get.ts     # GET /api/health
    │   └── users/
    │       ├── get.ts     # GET /api/v1/users
    │       ├── post.ts    # POST /api/v1/users
    │       └── data.ts    # インメモリデータ（PoC 用）
    └── schemas/
        └── user.ts        # Zod v4 スキーマ（フロント・バックエンド共有）
```

### なぜフロントとバックを分離するか

HonoX は OpenAPI スキーマ生成をサポートしていない。外部に API を提供するため OpenAPI 準拠が必須なので、API は `app/apis/` に素の Hono で実装する。

### server.ts での統合

```typescript
import { createApp } from 'honox/server'
import api from './apis'

const app = createApp()
app.route('/api', api)  // API は /api 配下にマウント
export default app
```

## フロントエンド（`app/routes/`）

### レイアウト

DaisyUI Drawer を使ったサイドバーレイアウト。デスクトップでは常時表示、モバイルではハンバーガーメニュー。

### アイランドコンポーネント

- ファイル名 `$` プレフィックスでクライアント側ハイドレーション
- 状態管理は `hono/jsx` の `useState` を使う（React ではない）
- API 呼び出しは HonoRPC `hc<AppType>()` を使い、`fetch()` は直接使わない

```typescript
import { hc } from 'hono/client'
import type { AppType } from '../apis'

const client = hc<AppType>('/api')
const res = await client.health.$get()
```

### フォームバリデーション（Conform）

`@conform-to/zod` の `parseWithZod` でバックエンドと同じ Zod スキーマを使ってクライアントサイドバリデーションを行う。`@conform-to/react`（`useForm`, `getInputProps` 等）は React 依存のため hono/jsx では使えない。`useState` で状態管理し、`parseWithZod` だけを利用する。

```typescript
import { useState } from 'hono/jsx'
import { parseWithZod } from '@conform-to/zod/v4'
import { createUserSchema } from '../apis/schemas/user'

const handleSubmit = async (e: Event) => {
  e.preventDefault()
  const form = e.target
  if (!(form instanceof HTMLFormElement)) return

  const formData = new FormData(form)
  const result = parseWithZod(formData, { schema: createUserSchema })

  if (result.status !== 'success') {
    setFieldErrors(result.error ?? {})  // フィールドごとのエラーを表示
    return
  }

  // バリデーション通過 → API 呼び出し
  await client.v1.users.$post({ json: result.value })
}
```

## バックエンド（`app/apis/`）

### ルートファイルの書き方（重要）

**必ず `new Hono<Env>().get(...)` のメソッドチェーンで書く。**

```typescript
// OK: チェーンで型情報が保持される
const route = new Hono<Env>().get('/', describeRoute({...}), (c) => {
  return c.json({ status: 'ok' }, 200)
})
export default route
```

```typescript
// NG: app.get() の戻り値を捨てるとルート型情報がロストし、hc() が unknown になる
const app = new Hono<Env>()
app.get('/', describeRoute({...}), (c) => { ... })
export default app
```

Hono の `.get()` / `.post()` 等は戻り値にルート型情報を含む。変数に代入しないと TypeScript 上は型情報が失われ、HonoRPC の `hc<AppType>()` が `unknown` を返す。

### apis/index.ts のパターン

```typescript
const app = new Hono<Env>()

// ミドルウェア・ドキュメント系は statement で OK（型推論不要）
app.use('/v1/*', bearerAuth({ token: TOKEN }))
app.get('/docs/openapi.json', openAPIRouteHandler(app, { ... }))
app.get('/docs', swaggerUI({ url: '/api/docs/openapi.json' }))  // → /api/docs でアクセス

// ルート登録はチェーンで routes に入れる（hc の型推論に必要）
export const routes = app
  .route('/health', healthRoute)
  .route('/v1/users', usersRoute)

export default app
export type AppType = typeof routes
```

`openAPIRouteHandler(app, ...)` が `app` 自体を引数に取るため、全てを1チェーンにはできない。ミドルウェア・ドキュメント系は statement で登録し、API ルートだけチェーンして `routes` に入れ、`AppType` を導出する。

### OpenAPI 定義

各ルートファイルで `describeRoute` + `resolver` + `validator` を使う。

```typescript
import { describeRoute, resolver, validator } from 'hono-openapi'

const route = new Hono<Env>().post(
  '/',
  describeRoute({
    tags: ['users'],
    summary: 'Create user',
    security: [{ Bearer: [] }],
    responses: {
      201: {
        description: 'User created',
        content: { 'application/json': { schema: resolver(userSchema) } },
      },
    },
  }),
  validator('json', createUserSchema),
  (c) => {
    const body = c.req.valid('json')
    return c.json(newUser, 201)
  }
)
```

### 認証

Bearer トークン認証。`hono/bearer-auth` の `bearerAuth()` ミドルウェアを使用。

## コーディングルール

- **`as`・`any`・`unknown` 型は絶対に使わない**
- Hono インスタンスは必ず `new Hono<Env>()` で型引数を渡す（`global.d.ts` で Env を拡張しているため、省略すると型が合わない）
- UI コンポーネントは DaisyUI のクラスを使う（https://daisyui.com/components/）
- JSX は `hono/jsx`（React ではない）
