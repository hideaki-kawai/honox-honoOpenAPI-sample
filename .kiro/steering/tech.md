# Technology Stack

## Architecture

フロントエンド（HonoX）とバックエンド（Hono）を分離した SSR + API アーキテクチャ。単一の Cloudflare Workers ワーカーとしてデプロイされ、フロントエンドルートと API ルートを同一アプリでホストする。

## Core Technologies

- **Language**: TypeScript（strict モード）
- **Framework**: HonoX 0.1.x（フロントエンド）、Hono 4.x（API）
- **Runtime**: Cloudflare Workers
- **Build**: Vite 6.x
- **Package Manager**: pnpm

## Key Libraries

- **honox** — ファイルベースルーティング・SSR・アイランドアーキテクチャ
- **hono** — 軽量 Web フレームワーク。API 側のコア
- **@hono/zod-openapi**（予定）— Zod スキーマから OpenAPI 仕様を生成
- **tailwindcss v4** — ユーティリティファーストの CSS（Vite プラグインとして統合）

## Development Standards

### Type Safety
- TypeScript strict モード有効
- JSX ランタイムは `hono/jsx`（React ではない）
- Cloudflare Workers の型は `@cloudflare/workers-types` で提供
- Hono の `Env` 型拡張は `app/global.d.ts` で管理

### Code Quality
テストランナー・リンター・フォーマッターは未導入。

### Testing
未導入。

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
| フロントエンドに HonoX、API に素の Hono | HonoX は OpenAPI スキーマ生成をサポートしないため分離 |
| JSX ランタイムに `hono/jsx` | React 非依存。Hono エコシステムに統一 |
| Tailwind CSS v4 を Vite プラグインで使用 | PostCSS 不要。`@import 'tailwindcss'` で簡潔に統合 |
| Cloudflare Workers デプロイ | エッジ実行による低レイテンシ。Workers エコシステム（KV, R2, D1）活用 |

---
_Document standards and patterns, not every dependency_
