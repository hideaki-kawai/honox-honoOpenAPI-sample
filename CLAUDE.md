# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

HonoX + Hono + Cloudflare Workers で構築されたフルスタック Web アプリケーション。パッケージマネージャは **pnpm**。

## コマンド

```bash
pnpm dev        # 開発サーバー起動（Vite）
pnpm build      # ビルド（クライアント→サーバーの順）
pnpm preview    # Wrangler でローカルプレビュー（ビルド後に実行）
pnpm deploy     # ビルド＋Cloudflare Workers へデプロイ
```

テストランナー・リンター・フォーマッターは未導入。

## アーキテクチャ

### フロントエンドとバックエンドの分離

このプロジェクトはフロントエンドとバックエンドを明確に分離している。

| ディレクトリ | 役割 | フレームワーク | 理由 |
|---|---|---|---|
| `app/routes/` | **フロントエンド** — 管理画面（数ページ） | HonoX | ファイルベースルーティング・SSR・アイランドアーキテクチャ |
| `app/apis/` | **バックエンド** — API エンドポイント | Hono（HonoX ではない） | OpenAPI スキーマ生成が必要（HonoX では不可） |

**最重要機能**: OpenAPI ドキュメント UI の提供と OpenAPI JSON スキーマの生成。API は `app/apis/` に Hono で実装し、OpenAPI 仕様に準拠したエンドポイントとスキーマを提供する。

### フロントエンド: `app/routes/`（HonoX）

HonoX のファイルベースルーティングを使用。`app/routes/` 配下のファイルが URL パスに対応する。

- **通常のルート**: `index.tsx` → `/`、`about.tsx` → `/about`
- **アイランドコンポーネント**: `$` プレフィックス付きファイル（例: `$counter.tsx`）はクライアント側でハイドレーションされるインタラクティブコンポーネント
- **レイアウト**: `_renderer.tsx` — HTML の共通レイアウト（`<html>`, `<head>`, `<body>` の構造）
- **エラーハンドラ**: `_404.tsx`（NotFoundHandler）、`_error.tsx`（ErrorHandler）

### バックエンド: `app/apis/`（Hono + OpenAPI）

HonoX ではなく素の Hono を使用する。理由は HonoX が OpenAPI スキーマ生成をサポートしていないため。`@hono/zod-openapi` 等を用いて、型安全な API エンドポイントと OpenAPI 仕様を同時に定義する。

### エントリポイント

- `app/server.ts` — サーバー側エントリ。`createApp()` でアプリを生成。API ルートもここでマウントする
- `app/client.ts` — クライアント側エントリ。`createClient()` でアイランドをハイドレーション

### JSX

JSX のインポートソースは `hono/jsx`（`tsconfig.json` で設定済み）。React ではなく Hono の JSX ランタイムを使用する。クライアント側の状態管理には `hono/jsx` の `useState` を使う。

### スタイリング

Tailwind CSS v4 を Vite プラグインとして使用。エントリポイントは `app/style.css`。

### デプロイ先

Cloudflare Workers。設定は `wrangler.jsonc`。ビルド成果物は `dist/` に出力される。

### 型定義

`app/global.d.ts` で Hono の `Env` インターフェースを拡張。Cloudflare のバインディング（KV, R2, D1 など）を追加する場合はここの `Bindings` 型を更新する。

## ルート作成パターン

フロントエンドページを追加する場合（`app/routes/`）:

```tsx
import { createRoute } from 'honox/factory'

export default createRoute((c) => {
  return c.render(<div>ページ内容</div>)
})
```

インタラクティブなアイランドコンポーネントを作る場合はファイル名を `$` で始める（例: `$myComponent.tsx`）。


# AI-DLC and Spec-Driven Development

Kiro-style Spec Driven Development implementation on AI-DLC (AI Development Life Cycle)

## Project Context

### Paths
- Steering: `.kiro/steering/`
- Specs: `.kiro/specs/`

### Steering vs Specification

**Steering** (`.kiro/steering/`) - Guide AI with project-wide rules and context
**Specs** (`.kiro/specs/`) - Formalize development process for individual features

### Active Specifications
- Check `.kiro/specs/` for active specifications
- Use `/kiro:spec-status [feature-name]` to check progress

## Development Guidelines
- Think in English, generate responses in Japanese. All Markdown content written to project files (e.g., requirements.md, design.md, tasks.md, research.md, validation reports) MUST be written in the target language configured for this specification (see spec.json.language).

## Minimal Workflow
- Phase 0 (optional): `/kiro:steering`, `/kiro:steering-custom`
- Phase 1 (Specification):
  - `/kiro:spec-init "description"`
  - `/kiro:spec-requirements {feature}`
  - `/kiro:validate-gap {feature}` (optional: for existing codebase)
  - `/kiro:spec-design {feature} [-y]`
  - `/kiro:validate-design {feature}` (optional: design review)
  - `/kiro:spec-tasks {feature} [-y]`
- Phase 2 (Implementation): `/kiro:spec-impl {feature} [tasks]`
  - `/kiro:validate-impl {feature}` (optional: after implementation)
- Progress check: `/kiro:spec-status {feature}` (use anytime)

## Development Rules
- 3-phase approval workflow: Requirements → Design → Tasks → Implementation
- Human review required each phase; use `-y` only for intentional fast-track
- Keep steering current and verify alignment with `/kiro:spec-status`
- Follow the user's instructions precisely, and within that scope act autonomously: gather the necessary context and complete the requested work end-to-end in this run, asking questions only when essential information is missing or the instructions are critically ambiguous.

## Steering Configuration
- Load entire `.kiro/steering/` as project memory
- Default files: `product.md`, `tech.md`, `structure.md`
- Custom files are supported (managed via `/kiro:steering-custom`)
