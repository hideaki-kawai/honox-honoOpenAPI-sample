# Implementation Plan

- [x] 1. DaisyUI を Tailwind CSS v4 プラグインとしてインストールし、スタイルシートに統合する
  - DaisyUI パッケージを devDependencies に追加する
  - `app/style.css` に DaisyUI プラグインディレクティブを追加し、既存の Tailwind 設定と共存させる
  - 開発サーバーで DaisyUI コンポーネントクラスが適用されることを確認する
  - _Requirements: 1.1, 1.2_

- [x] 2. Drawer サイドバー付き共通レイアウトを構築する
- [x] 2.1 `_renderer.tsx` に DaisyUI Drawer 構造を組み込み、全ページ共通のレイアウトシェルを構築する
  - `<body>` 内を Drawer コンポーネント構造（`drawer` > `drawer-toggle` + `drawer-content` + `drawer-side`）でラップする
  - デスクトップ幅ではサイドバーを常時表示（`lg:drawer-open`）、モバイル幅では checkbox トグルで開閉できるようにする
  - `drawer-content` 内に Navbar を配置し、モバイル用のハンバーガーボタン（`lg:hidden`）を設置する
  - `drawer-overlay` でサイドバー外タップによる閉じ動作を提供する
  - `children`（各ページのコンテンツ）を `drawer-content` の適切な位置に配置する
  - _Requirements: 2.1, 2.3, 2.4_

- [x] 2.2 サイドバーに DaisyUI Menu コンポーネントでナビゲーションリンクを実装する
  - DaisyUI `menu` クラスを使用したナビゲーションリストをサイドバーに配置する
  - ダッシュボード（`/`）、API テスト（`/api-test`）等のナビゲーション項目を `<a>` タグで定義する
  - DaisyUI コンポーネントを活用してサイドバーの見た目を整える（ロゴやタイトル等）
  - _Requirements: 2.2, 2.5_

- [x] 3. ダッシュボードページを DaisyUI コンポーネントで構築する
  - `app/routes/index.tsx` を DaisyUI コンポーネントを活用したダッシュボードに更新する
  - DaisyUI `stats` コンポーネントで 3〜4 個のサンプル KPI（統計値）を表示する
  - DaisyUI `card` コンポーネントでサンプル情報カードを配置する
  - `createRoute()` + `c.render()` パターンを維持し、Drawer レイアウト内に正しく表示されることを確認する
  - 既存の Counter アイランドコンポーネント参照を整理する
  - _Requirements: 3.1, 3.2, 3.3_
