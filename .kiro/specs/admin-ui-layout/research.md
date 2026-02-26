# Research & Design Decisions

## Summary
- **Feature**: `admin-ui-layout`
- **Discovery Scope**: Simple Addition（UI レイアウト変更）
- **Key Findings**:
  - DaisyUI v5 は Tailwind CSS v4 に対応。`@plugin "daisyui"` ディレクティブで統合
  - Drawer コンポーネントは checkbox ベースのトグル方式。`lg:drawer-open` でレスポンシブ対応
  - 現在の `style.css` は `@import 'tailwindcss' source('../app')` 形式。DaisyUI プラグイン追加が必要

## Research Log

### DaisyUI v5 + Tailwind CSS v4 統合
- **Context**: プロジェクトは Tailwind CSS v4 を使用。DaisyUI の互換性確認が必要
- **Sources Consulted**: https://daisyui.com/docs/install/
- **Findings**:
  - 最新バージョン: 5.5.19
  - インストール: `pnpm add -D daisyui@latest`
  - CSS 統合: `@import "tailwindcss"; @plugin "daisyui";`
  - 現在の `source('../app')` 指定との共存が必要
- **Implications**: `style.css` を `@import "tailwindcss" source("../app"); @plugin "daisyui";` に更新

### DaisyUI Drawer コンポーネント
- **Context**: サイドバーナビゲーションの実装パターン調査
- **Sources Consulted**: https://daisyui.com/components/drawer/
- **Findings**:
  - 構造: `drawer` > `drawer-toggle`(checkbox) + `drawer-content` + `drawer-side`
  - レスポンシブ: `lg:drawer-open` でデスクトップ常時表示、モバイルはトグル
  - オーバーレイ: `drawer-overlay` でサイドバー外クリックで閉じる
  - メニュー: `menu` コンポーネントと組み合わせてサイドバーナビを構成
- **Implications**: `_renderer.tsx` の `<body>` 内を Drawer 構造でラップする

### DaisyUI Stat / Menu コンポーネント
- **Context**: ダッシュボードとナビゲーションの UI パターン
- **Sources Consulted**: https://daisyui.com/components/stat/, https://daisyui.com/components/menu/
- **Findings**:
  - Stat: `stats` > `stat` > `stat-title` + `stat-value` + `stat-desc`。レスポンシブは `stats-vertical lg:stats-horizontal`
  - Menu: `menu` クラスの `<ul>`。`menu-active` でアクティブ状態。サイドバー向けに `menu bg-base-200 min-h-full w-80 p-4`
- **Implications**: ダッシュボードページに Stat コンポーネント、サイドバーに Menu コンポーネントを使用

## Design Decisions

### Decision: _renderer.tsx への Drawer 組み込み
- **Context**: 全ページ共通のレイアウトとして Drawer サイドバーを適用する必要がある
- **Alternatives Considered**:
  1. `_renderer.tsx` に直接 Drawer を組み込む — 全ページに自動適用
  2. 各ページで個別に Drawer をラップ — ページごとに柔軟だが重複コード
- **Selected Approach**: `_renderer.tsx` に Drawer を組み込み、全ページに一括適用
- **Rationale**: PoC として全ページ統一レイアウトで十分。HonoX の `jsxRenderer` パターンに合致
- **Trade-offs**: レイアウトなしページが作れなくなるが、PoC では不要

### Decision: Checkbox ベースのトグル（JavaScript 不要）
- **Context**: DaisyUI Drawer は checkbox でトグルする CSS-only パターン
- **Selected Approach**: DaisyUI 標準の checkbox トグルをそのまま使用
- **Rationale**: SSR 環境で JavaScript なしでも動作。アイランドアーキテクチャの方針に合致（必要最小限のクライアント JS）

## Risks & Mitigations
- `source("../app")` と `@plugin "daisyui"` の共存 — ビルド時に動作確認

## References
- [DaisyUI Install](https://daisyui.com/docs/install/) — v5 + Tailwind CSS v4 統合手順
- [DaisyUI Drawer](https://daisyui.com/components/drawer/) — Drawer コンポーネント仕様
- [DaisyUI Stat](https://daisyui.com/components/stat/) — 統計表示コンポーネント
- [DaisyUI Menu](https://daisyui.com/components/menu/) — メニューナビゲーション
