# Project Structure

## Organization Philosophy

**フロントエンド・バックエンド分離型 + 内部/外部 API 分離**。`app/routes/`（HonoX）と `app/apis/`（Hono）を明確に分け、それぞれのフレームワークの強みを活かす。フロントエンド専用の内部 API は `app/routes/rpc/admin/index.ts` に HonoX AppFile パターンで配置し、HonoRPC で型安全に呼び出す。外部公開する API は `app/apis/` に OpenAPI + Bearer 認証で定義。共通のエントリポイント `app/server.ts` で統合される。

## Directory Patterns

### フロントエンドルート
**Location**: `app/routes/`
**Purpose**: HonoX ファイルベースルーティングによるページ定義
**Conventions**:
- `index.tsx` → `/`、`about.tsx` → `/about` のようにファイル名が URL パスに対応
- `_` プレフィックス: 特殊ファイル（`_renderer.tsx` はレイアウト、`_404.tsx` / `_error.tsx` はエラーハンドラ）
- `$` プレフィックス: アイランドコンポーネント（クライアント側でハイドレーション）
- **ディレクトリルート**: ページとそのアイランドコンポーネントを同一ディレクトリに配置（例: `routes/user/index.tsx` + `$health-check.tsx` + `$user-form.tsx`）
- **AppFile パターン**: `export default app`（Hono インスタンス）で内部 API を定義可能（例: `routes/rpc/admin/index.ts` → `/rpc/admin/*`）。HonoRPC の型推論が効く

### 内部 API
**Location**: `app/routes/rpc/admin/index.ts`
**Purpose**: フロントエンド専用の内部 API。HonoX の AppFile パターンで Hono インスタンスをエクスポート
**Conventions**:
- 認証不要（フロントエンドからのみ呼び出す）
- `@hono/zod-validator` の `zValidator` でバリデーション（`describeRoute` は HonoRPC 型推論を壊すため不可）
- 全リソースを1ファイルにチェーン定義し、`AdminApiType` をエクスポート
- クライアントは `libs/api-client.ts` の `adminClient` 経由でアクセス

### 外部 API エンドポイント
**Location**: `app/apis/`
**Purpose**: Hono + hono-openapi による OpenAPI 準拠の外部公開 API 定義
**Conventions**:
- HonoX ではなく素の Hono を使用（OpenAPI スキーマ生成のため）
- **1 ディレクトリ = 1 リソース、1 ファイル = 1 HTTP メソッド**（例: `routes/tasks/get.ts`, `post.ts`）
- 各ルートファイルは `new Hono<Env>().get(...)` のメソッドチェーンで定義し `export default route`
- `apis/index.ts` でルート集約 + OpenAPI JSON + Swagger UI + `AppType` エクスポート
- Zod スキーマは `apis/schemas/` に配置し、フロントエンドからも直接インポート

### 共通コンポーネント
**Location**: `app/components/`
**Purpose**: DaisyUI ベースの再利用可能な UI コンポーネント（SSR・アイランド両方で使用可能）
**Conventions**:
- ファイル名は kebab-case（例: `card.tsx`, `stat.tsx`, `alert.tsx`）
- `export default function` で公開
- Props は型定義し、DaisyUI クラスをラップ
- DaisyUI は CSS のみでフロントエンド JS に依存しないため、SSR ページ・`$` アイランドコンポーネントの両方からインポート可能

### ユーティリティ
**Location**: `app/libs/`
**Purpose**: フロントエンド・バックエンド共通のユーティリティモジュール
**Conventions**:
- ファイル名は kebab-case（例: `api-client.ts`）
- HonoRPC クライアントファクトリ（外部 API: `createClient`、内部 API: `adminClient`）など、複数のアイランドコンポーネントで共有するロジックを配置
- アイランドコンポーネントから直接 `hc` を呼ばず、`libs/api-client.ts` 経由で統一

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

- **ルートファイル**: kebab-case（例: `index.tsx`, `user/`）
- **アイランドコンポーネント**: `$` + kebab-case（例: `$health-check.tsx`, `$user-form.tsx`）
- **特殊ファイル**: `_` + camelCase（例: `_renderer.tsx`）
- **API ルートファイル**: HTTP メソッド名（例: `get.ts`, `post.ts`）
- **共通コンポーネント**: kebab-case（例: `card.tsx`, `alert.tsx`）
- **コンポーネント関数**: PascalCase（例: `HealthCheck`, `UserForm`, `Card`, `Alert`）
- **ユーティリティファイル**: kebab-case（例: `api-client.ts`）
- **一般関数・変数**: camelCase

## Import Organization

```typescript
// External packages
import { createRoute } from 'honox/factory'
import { useState } from 'hono/jsx'
import { parseWithZod } from '@conform-to/zod/v4'

// Shared components
import Card from '../../components/card'
import Alert from '../../components/alert'

// Shared utilities
import { createClient } from '../../libs/api-client'

// Relative imports (schemas, data, island components)
import { createUserSchema } from '../../apis/schemas/user'
import HealthCheck from './$health-check'
```

**Path Aliases**: 未設定（相対パスを使用）

## Code Organization Principles

- ルートファイルでは `createRoute()` を使い `export default` する
- アイランドコンポーネントは `export default function` で公開
- レイアウトは `jsxRenderer()` でラップして `export default` する
- クライアント側の状態管理は `hono/jsx` の `useState` を使用（React hooks ではない）
- API ルートファイルは `const route = new Hono<Env>().method(...)` でチェーン定義
- Zod スキーマはバックエンド（`apis/schemas/`）に定義し、フロントエンドから直接参照
- HonoRPC クライアントは `libs/api-client.ts` の `createClient()`（外部 API）/ `adminClient`（内部 API）を使用し、各コンポーネントで `hc` を直接呼ばない

---
_Document patterns, not file trees. New files following patterns shouldn't require updates_
