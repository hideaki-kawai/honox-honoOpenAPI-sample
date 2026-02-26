# Design Document: admin-ui-layout

## Overview

**Purpose**: DaisyUI を Tailwind CSS v4 と統合し、Drawer サイドバー付きの管理画面レイアウトを全ページに適用する。
**Users**: 管理者が管理画面を利用し、開発者がレイアウトパターンを PoC として検証する。
**Impact**: 既存の `_renderer.tsx` を Drawer レイアウトで拡張し、`style.css` に DaisyUI プラグインを追加する。

### Goals
- DaisyUI v5 を Tailwind CSS v4 プラグインとして導入
- Drawer サイドバー付き共通レイアウトを全ページに適用
- レスポンシブ対応（デスクトップ: サイドバー常時表示、モバイル: トグル）
- DaisyUI コンポーネントを活用したダッシュボードページの構築

### Non-Goals
- 認証・ログイン画面（別 spec で対応）
- API エンドポイントの実装
- ダークモード切り替え機能
- 複雑なダッシュボードデータの動的取得（静的サンプルデータで十分）

## Architecture

### Existing Architecture Analysis
- `_renderer.tsx` が HTML 共通レイアウト（`<html>`, `<head>`, `<body>`）を提供
- `style.css` が `@import 'tailwindcss' source('../app')` で Tailwind を読み込み
- ルートファイルは `createRoute()` + `c.render()` でコンテンツを描画
- Drawer レイアウトは `_renderer.tsx` の `<body>` 内に組み込むことで全ページに適用

### Architecture Pattern & Boundary Map

```mermaid
graph TB
    subgraph HonoX_SSR
        Renderer[_renderer.tsx]
        Renderer --> DrawerLayout[Drawer Layout]
        DrawerLayout --> Sidebar[Sidebar Navigation]
        DrawerLayout --> Content[Page Content Area]
        Content --> DashboardPage[index.tsx]
        Content --> FuturePages[Other Pages]
    end
    subgraph Styling
        StyleCSS[style.css]
        StyleCSS --> TailwindCSS[Tailwind CSS v4]
        StyleCSS --> DaisyUIPlugin[DaisyUI v5 Plugin]
    end
```

**Architecture Integration**:
- Selected pattern: HonoX レイアウトレイヤー拡張（`_renderer.tsx` に Drawer を組み込み）
- Domain boundaries: レイアウト（`_renderer.tsx`）とページコンテンツ（各ルートファイル）を分離
- Existing patterns preserved: `jsxRenderer` + `c.render()` パターン
- New components rationale: Drawer レイアウトは全ページ共通の UI シェルとして必要
- Steering compliance: HonoX SSR パターン、DaisyUI 優先使用方針に準拠

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Frontend | HonoX 0.1.x + hono/jsx | SSR レイアウト描画 | 既存 |
| CSS | Tailwind CSS v4 + DaisyUI v5 | スタイリング + UIコンポーネント | DaisyUI を新規追加 |
| Infrastructure | Cloudflare Workers | デプロイ先 | 既存・変更なし |

## Requirements Traceability

| Requirement | Summary | Components | Interfaces |
|-------------|---------|------------|------------|
| 1.1 | DaisyUI pnpm インストール + Tailwind v4 統合 | StyleConfig | — |
| 1.2 | style.css で DaisyUI 読み込み | StyleConfig | — |
| 2.1 | Drawer サイドバーレイアウト | RendererLayout, SidebarNav | — |
| 2.2 | ナビゲーションリンク表示 | SidebarNav | NavigationItem |
| 2.3 | HonoX SSR 描画 | RendererLayout | — |
| 2.4 | モバイルトグル開閉 | RendererLayout | — |
| 2.5 | DaisyUI コンポーネント優先使用 | 全コンポーネント | — |
| 3.1 | ルートパスでダッシュボード表示 | DashboardPage | — |
| 3.2 | サンプルコンテンツ（カード・統計） | DashboardPage | — |
| 3.3 | Drawer レイアウト内表示 | DashboardPage | — |

## Components and Interfaces

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
|-----------|-------------|--------|--------------|------------------|-----------|
| StyleConfig | Styling | DaisyUI プラグイン統合 | 1.1, 1.2 | Tailwind CSS v4 (P0) | — |
| RendererLayout | Layout | Drawer サイドバー付き共通レイアウト | 2.1, 2.3, 2.4 | DaisyUI Drawer (P0), SidebarNav (P0) | State |
| SidebarNav | Layout | サイドバーナビゲーション | 2.2, 2.5 | DaisyUI Menu (P0) | — |
| DashboardPage | Page | ダッシュボードトップページ | 3.1, 3.2, 3.3 | DaisyUI Stat/Card (P1) | — |

### Styling Layer

#### StyleConfig

| Field | Detail |
|-------|--------|
| Intent | DaisyUI v5 を Tailwind CSS v4 プラグインとして統合し全ページで利用可能にする |
| Requirements | 1.1, 1.2 |

**Responsibilities & Constraints**
- `app/style.css` に `@plugin "daisyui"` を追加
- 既存の `source("../app")` 指定を維持しつつ DaisyUI プラグインを共存させる

**Dependencies**
- External: daisyui v5 — Tailwind CSS v4 プラグイン (P0)
- External: tailwindcss v4 — CSS フレームワーク (P0、既存)

**Implementation Notes**
- `pnpm add -D daisyui@latest` でインストール
- `style.css` を `@import "tailwindcss" source("../app"); @plugin "daisyui";` に更新

### Layout Layer

#### RendererLayout

| Field | Detail |
|-------|--------|
| Intent | `_renderer.tsx` で DaisyUI Drawer コンポーネントを用いた共通レイアウトを提供する |
| Requirements | 2.1, 2.3, 2.4 |

**Responsibilities & Constraints**
- `<body>` 内を DaisyUI Drawer 構造でラップ
- デスクトップ（`lg` 以上）ではサイドバー常時表示（`lg:drawer-open`）
- モバイルでは checkbox トグルでサイドバー開閉
- `children` はドロワーの `drawer-content` 内に配置

**Dependencies**
- Inbound: 全ルートファイル — `c.render()` 経由でコンテンツを受け取る (P0)
- Outbound: SidebarNav — サイドバー内にナビゲーションを描画 (P0)
- External: DaisyUI Drawer — レイアウト構造 (P0)

**Contracts**: State [x]

##### State Management
- Drawer の開閉状態は DaisyUI 標準の checkbox (`drawer-toggle`) で管理
- JavaScript 不要の CSS-only トグル（SSR 環境に適合）
- `lg:drawer-open` によりデスクトップでは常時オープン状態

**Implementation Notes**
- `_renderer.tsx` の `jsxRenderer` 内で Drawer 構造を組む
- Navbar にハンバーガーボタン（`label for="drawer-toggle"`）を配置（モバイル用、`lg:hidden`）
- `drawer-overlay` でサイドバー外タップによる閉じ動作を提供

#### SidebarNav

| Field | Detail |
|-------|--------|
| Intent | DaisyUI Menu コンポーネントでサイドバーナビゲーションリンクを提供する |
| Requirements | 2.2, 2.5 |

**Responsibilities & Constraints**
- DaisyUI の `menu` クラスを使用したナビゲーションリスト
- ページ遷移用リンクを `<a>` タグで表示（HonoX は SSR ベースでクライアントサイドルーターを持たないため、標準の `<a>` タグがナビゲーションの正規手段。`honox/server` の `Link` は `<link>` 要素用でありナビゲーション用ではない）
- ナビゲーション項目はハードコードで定義（PoC 用途）

**Dependencies**
- Inbound: RendererLayout — Drawer の `drawer-side` 内に配置 (P0)
- External: DaisyUI Menu — ナビゲーション UI (P0)

**Implementation Notes**
- ナビゲーション項目: ダッシュボード (`/`)、API テスト (`/api-test`、後続 spec で実装)
- `menu-active` は現在のパスに応じて適用（将来的な拡張ポイント。PoC では静的で可）

### Page Layer

#### DashboardPage

| Field | Detail |
|-------|--------|
| Intent | ルートパス `/` にダッシュボードページを提供し、レイアウト動作を確認する |
| Requirements | 3.1, 3.2, 3.3 |

**Responsibilities & Constraints**
- `app/routes/index.tsx` を DaisyUI コンポーネントを活用したダッシュボードに置き換え
- サンプルの統計カード（DaisyUI Stat）とカード（DaisyUI Card）を表示
- 静的サンプルデータ（PoC 用途）

**Dependencies**
- Inbound: RendererLayout — `drawer-content` 内に描画 (P0)
- External: DaisyUI Stat, Card — UI コンポーネント (P1)

**Implementation Notes**
- `createRoute()` + `c.render()` パターンを維持
- DaisyUI `stats` で 3-4 個のサンプル KPI を表示
- DaisyUI `card` でサンプル情報カードを配置
- 既存の Counter アイランドコンポーネント（`$counter.tsx`）は削除または別ページへ移動

## Error Handling

### Error Strategy
- `_404.tsx` と `_error.tsx` は既存のまま維持。Drawer レイアウト内で表示される
- DaisyUI 導入失敗時はビルドエラーとして検出（`pnpm build` で確認）

## Testing Strategy

### E2E/UI Tests
- DaisyUI が正しく読み込まれ、Drawer レイアウトが表示される
- モバイル幅でサイドバートグルが動作する
- デスクトップ幅でサイドバーが常時表示される
- ダッシュボードページが `/` でアクセス可能
- ナビゲーションリンクが正しく遷移する
