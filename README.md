# HonoX + Hono + Cloudflare Workers

管理画面付きの API サーバー。HonoX（SSR）+ Hono（OpenAPI 準拠 API）+ Cloudflare Workers。

## 技術スタック

- **フロントエンド**: HonoX（SSR + アイランドアーキテクチャ）
  - バックエンドの Hono と同じランタイム・同じ JSX エンジン（hono/jsx）で統一でき、フロントとバックで技術スタックが分断しない
  - API がメインだが管理画面など軽量なフロントエンドも必要なケースに最適 — Next.js ほどの重厚なフレームワークは不要で、SSR + 必要な箇所だけアイランドで JS を差し込む軽量設計
  - 同一 Cloudflare Workers に同居デプロイでき、別途フロントエンド用のインフラが不要
  - ファイルベースルーティングで少数ページならほぼ設定不要
- **バックエンド**: Hono + hono-openapi（OpenAPI スキーマ生成）
- **UI**: DaisyUI v5（Tailwind CSS v4 プラグイン。純粋な CSS クラスのみで構成されフロントエンド JS に依存しないため、HonoX の SSR + アイランドアーキテクチャと相性が良い。React 等の特定フレームワークに縛られず、hono/jsx でそのまま使える）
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
| http://localhost:5173/user | User 管理（Health Check + User 作成フォーム） |
| http://localhost:5173/api/docs | Swagger UI |
| http://localhost:5173/api/docs/openapi.json | OpenAPI JSON |
| http://localhost:5173/api/health | Health Check |
| http://localhost:5173/api/v1/tasks | Tasks API（Bearer 認証必須） |
| http://localhost:5173/rpc/admin/users | 内部 Users API（認証不要、フロントエンド専用） |

## アーキテクチャ

### ディレクトリ構成

```
app/
├── server.ts              # サーバー側全体のエントリーポイント。HonoX のアプリ（フロント）を生成し、API（バックエンド）を `/api` パスにまとめてマウントする役割
├── client.ts              # ブラウザ側のエントリーポイント（クライアント側 JS）。`createClient()` を使い、`$` で始まるアイランドコンポーネントをページ内でハイドレーション（クライアントでインタラクティブ化）する役割
├── global.d.ts            # Hono Env 型拡張（Bindings, Variables）
├── style.css              # Tailwind CSS v4 + DaisyUI エントリ
├── components/            # 共通 UI コンポーネント（SSR・アイランド両方で使用可能）
│   ├── card.tsx           # Card コンポーネント（DaisyUI card ラッパー）
│   ├── stat.tsx           # Stat コンポーネント（DaisyUI stat ラッパー）
│   └── alert.tsx          # Alert コンポーネント（DaisyUI alert ラッパー）
├── libs/                  # 共通ユーティリティ
│   └── api-client.ts      # HonoRPC クライアント（外部 API: createClient / 内部 API: adminClient）
├── routes/                # フロントエンド（HonoX ファイルベースルーティング）
│   ├── _renderer.tsx      # 共通レイアウト（DaisyUI Drawer サイドバー）
│   ├── index.tsx          # ダッシュボード（/）
│   ├── rpc/
│   │   └── admin/
│   │       └── index.ts   # 内部 API（Hono AppFile → /rpc/admin/*）認証不要、HonoRPC で型安全に呼び出し
│   └── user/              # User 管理ページ（/user）
│       ├── index.tsx      # ルートページ
│       ├── $health-check.tsx # クライアントコンポーネント（アイランド）: HonoRPC Health Check
│       └── $user-form.tsx # クライアントコンポーネント（アイランド）: Conform バリデーション付き User 作成フォーム
└── apis/                  # 外部 API（素の Hono + OpenAPI + Bearer 認証）
    ├── index.ts           # API ルート集約 + OpenAPI + Swagger UI + AppType エクスポート
    ├── routes/            # 1 ディレクトリ = 1 リソース、1 ファイル = 1 HTTP メソッド
    │   ├── health/
    │   │   └── get.ts     # GET /api/health
    │   └── tasks/
    │       ├── get.ts     # GET /api/v1/tasks
    │       ├── post.ts    # POST /api/v1/tasks
    │       └── data.ts    # インメモリデータ（PoC 用）
    └── schemas/
        ├── user.ts        # Zod v4 スキーマ（内部 API + フロントエンドで共有）
        └── task.ts        # Zod v4 スキーマ（外部 API 用）
```

### 内部 API と外部 API の分離

| パス | 用途 | 定義場所 | 認証 |
|---|---|---|---|
| `/` | ページ（SSR） | `routes/` | なし |
| `/rpc/admin/*` | 内部 API（フロントエンド専用、HonoRPC） | `routes/rpc/admin/index.ts` | なし |
| `/api/*` | 外部 API（OpenAPI + Bearer 認証） | `apis/` | Bearer |

- **外部 API**（`app/apis/`）: OpenAPI スキーマ生成が必要なため、素の Hono + `hono-openapi` で実装。HonoX は OpenAPI をサポートしていない
- **内部 API**（`app/routes/rpc/admin/index.ts`）: フロントエンドからのみ使う API。HonoX の AppFile パターン（`export default app`）で Hono インスタンスをエクスポートし、HonoRPC で型安全に呼び出す。`@hono/zod-validator` の `zValidator` でバリデーション（`describeRoute` は HonoRPC の型推論を壊すため使わない）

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

### 共通コンポーネント（`app/components/`）

DaisyUI の HTML マークアップを再利用可能なコンポーネントとしてラップ。SSR ページ（`routes/`）とアイランドコンポーネント（`$` ファイル）の両方からインポート可能。DaisyUI は CSS のみでフロントエンド JS に依存しないため、どちらでも問題なく動作する。

```typescript
import Card from '../components/card'
import Stat from '../components/stat'
import Alert from '../components/alert'

// Card: タイトル、本文、アクションボタンを含むカード
<Card title="タイトル" actions={<button class="btn">Action</button>}>
  <p>カードの内容</p>
</Card>

// Stat: stats コンテナ内の個別統計項目
<Stat title="Users" value="1,024" desc="+12%" valueClass="text-primary" />

// Alert: info / success / warning / error バリアント
<Alert variant="error">エラーメッセージ</Alert>
```

### アイランドコンポーネント

- ファイル名 `$` プレフィックスでクライアント側ハイドレーション
- 状態管理は `hono/jsx` の `useState` を使う（React ではない）
- API 呼び出しは HonoRPC `hc<AppType>()` を使い、`fetch()` は直接使わない

```typescript
import { createClient, adminClient } from '../libs/api-client'

// 外部 API（認証なし — health 等）
const client = createClient()
const res = await client.health.$get()

// 外部 API（Bearer 認証あり）
const authClient = createClient({ Authorization: `Bearer ${token}` })
const res = await authClient.v1.tasks.$get()

// 内部 API（認証不要、フロントエンド専用）
const res = await adminClient.users.$post({ json: { name, email } })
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

  // バリデーション通過 → 内部 API 呼び出し
  await adminClient.users.$post({ json: result.value })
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
const api = new Hono<Env>()

// ミドルウェア・ドキュメント系は statement で OK（型推論不要）
api.use('/v1/*', bearerAuth({ token: TOKEN }))
api.get('/docs/openapi.json', openAPIRouteHandler(api, { ... }))
api.get('/docs', swaggerUI({ url: '/api/docs/openapi.json' }))  // → /api/docs でアクセス

// ルート登録はチェーンで routes に入れる（hc の型推論に必要）
export const routes = api
  .route('/health', healthRoute)
  .route('/v1/tasks', tasksRoute)

export default api
export type AppType = typeof routes
```

`openAPIRouteHandler(api, ...)` が `api` 自体を引数に取るため、全てを1チェーンにはできない。ミドルウェア・ドキュメント系は statement で登録し、API ルートだけチェーンして `routes` に入れ、`AppType` を導出する。変数名は `api`（`server.ts` の `import api from './apis'` と一致させるため）。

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
