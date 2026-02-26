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

### API エンドポイント
**Location**: `app/apis/`
**Purpose**: Hono + OpenAPI による API 定義
**Conventions**:
- HonoX ではなく素の Hono を使用（OpenAPI スキーマ生成のため）
- `@hono/zod-openapi` 等で型安全な API とスキーマを同時定義
- `app/server.ts` でルートアプリにマウント

### エントリポイント
**Location**: `app/server.ts`（サーバー）、`app/client.ts`（クライアント）
**Purpose**: アプリケーション初期化。サーバー側で `createApp()` + API マウント、クライアント側で `createClient()` によるアイランドハイドレーション

### スタイル
**Location**: `app/style.css`
**Purpose**: Tailwind CSS v4 のエントリポイント。`@import 'tailwindcss'` で全体スタイルを読み込み

### 型定義
**Location**: `app/global.d.ts`
**Purpose**: Hono の `Env` インターフェース拡張。Cloudflare バインディング追加時はここの `Bindings` 型を更新

## Naming Conventions

- **ルートファイル**: kebab-case（例: `index.tsx`, `about.tsx`）
- **アイランドコンポーネント**: `$` + camelCase（例: `$counter.tsx`）
- **特殊ファイル**: `_` + camelCase（例: `_renderer.tsx`）
- **コンポーネント関数**: PascalCase（例: `Counter`）
- **一般関数・変数**: camelCase

## Import Organization

```typescript
// External packages
import { createRoute } from 'honox/factory'
import { useState } from 'hono/jsx'

// Relative imports
import Counter from './$counter'
```

**Path Aliases**: 未設定（相対パスを使用）

## Code Organization Principles

- ルートファイルでは `createRoute()` を使い `export default` する
- アイランドコンポーネントは `export default function` で公開
- レイアウトは `jsxRenderer()` でラップして `export default` する
- クライアント側の状態管理は `hono/jsx` の `useState` を使用（React hooks ではない）

---
_Document patterns, not file trees. New files following patterns shouldn't require updates_
