# Project Structure

## Organization Philosophy

**フロントエンド・バックエンド分離型**。`app/routes/`（HonoX）と `app/apis/`（Hono）を明確に分け、それぞれのフレームワークの強みを活かす。共通のエントリポイント `app/server.ts` で統合される。

## Directory Patterns

### フロントエンドルート
**Location**: `app/routes/`
**Purpose**: HonoX ファイルベースルーティングによるページ定義
**Conventions**:
- `index.tsx` → `/`、`about.tsx` → `/about` のようにファイル名が URL パスに対応
- `_` プレフィックス: 特殊ファイル（`_renderer.tsx` はレイアウト、`_404.tsx` / `_error.tsx` はエラーハンドラ）
- `$` プレフィックス: アイランドコンポーネント（クライアント側でハイドレーション）
- **ディレクトリルート**: ページとそのアイランドコンポーネントを同一ディレクトリに配置（例: `routes/api-test/index.tsx` + `$api-test.tsx` + `$user-form.tsx`）

### API エンドポイント
**Location**: `app/apis/`
**Purpose**: Hono + hono-openapi による OpenAPI 準拠 API 定義
**Conventions**:
- HonoX ではなく素の Hono を使用（OpenAPI スキーマ生成のため）
- **1 ディレクトリ = 1 リソース、1 ファイル = 1 HTTP メソッド**（例: `routes/users/get.ts`, `post.ts`）
- 各ルートファイルは `new Hono<Env>().get(...)` のメソッドチェーンで定義し `export default route`
- `apis/index.ts` でルート集約 + OpenAPI JSON + Swagger UI + `AppType` エクスポート
- Zod スキーマは `apis/schemas/` に配置し、フロントエンドからも直接インポート

### エントリポイント
**Location**: `app/server.ts`（サーバー）、`app/client.ts`（クライアント）
**Purpose**: アプリケーション初期化。サーバー側で `createApp()` + `app.route('/api', api)` で API マウント、クライアント側で `createClient()` によるアイランドハイドレーション

### スタイル
**Location**: `app/style.css`
**Purpose**: Tailwind CSS v4 + DaisyUI のエントリポイント。`@import "tailwindcss"` + `@plugin "daisyui"` で統合

### 型定義
**Location**: `app/global.d.ts`
**Purpose**: Hono の `Env` インターフェース拡張。Cloudflare バインディング追加時はここの `Bindings` 型を更新

## Naming Conventions

- **ルートファイル**: kebab-case（例: `index.tsx`, `api-test/`）
- **アイランドコンポーネント**: `$` + kebab-case（例: `$api-test.tsx`, `$user-form.tsx`）
- **特殊ファイル**: `_` + camelCase（例: `_renderer.tsx`）
- **API ルートファイル**: HTTP メソッド名（例: `get.ts`, `post.ts`）
- **コンポーネント関数**: PascalCase（例: `ApiTest`, `UserForm`）
- **一般関数・変数**: camelCase

## Import Organization

```typescript
// External packages
import { createRoute } from 'honox/factory'
import { useState } from 'hono/jsx'
import { parseWithZod } from '@conform-to/zod/v4'

// Type imports
import type { AppType } from '../../apis'

// Relative imports (schemas, data, components)
import { createUserSchema } from '../../apis/schemas/user'
import ApiTest from './$api-test'
```

**Path Aliases**: 未設定（相対パスを使用）

## Code Organization Principles

- ルートファイルでは `createRoute()` を使い `export default` する
- アイランドコンポーネントは `export default function` で公開
- レイアウトは `jsxRenderer()` でラップして `export default` する
- クライアント側の状態管理は `hono/jsx` の `useState` を使用（React hooks ではない）
- API ルートファイルは `const route = new Hono<Env>().method(...)` でチェーン定義
- Zod スキーマはバックエンド（`apis/schemas/`）に定義し、フロントエンドから直接参照

---
_Document patterns, not file trees. New files following patterns shouldn't require updates_
