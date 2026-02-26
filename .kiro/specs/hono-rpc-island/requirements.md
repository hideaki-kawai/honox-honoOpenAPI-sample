# Requirements Document

## Introduction
HonoRPC を用いたアイランドコンポーネントからの型安全な API 通信を実装する。`$` プレフィックス付きアイランドコンポーネントから HonoRPC の `hc()` クライアント経由で API を呼び出す技術検証を行う。

**依存**: admin-ui-layout（レイアウト）、openapi-bearer-api（API エンドポイント）

## 共通制約

### UI コンポーネント方針
- ページ・コンポーネントを作成する際は、必ず DaisyUI で利用可能なコンポーネントがないか確認すること（参照: https://daisyui.com/components/）
- ボタン、フォーム、カード、テーブル、モーダル、アラート等、DaisyUI が提供するコンポーネントを優先的に使用する
- DaisyUI に該当コンポーネントがない場合のみ、Tailwind CSS のユーティリティクラスで独自実装する

## Requirements

### Requirement 1: HonoRPC クライアント通信
**Objective:** 開発者として、HonoRPC を用いてアイランドコンポーネントから型安全に API を呼び出したい。fetch 関数を直接使わず、型推論の効いた RPC クライアントで API 通信の技術検証を行うため。

#### Acceptance Criteria
1. The クライアント shall HonoRPC の hc() クライアントを用いて API を呼び出す
2. The クライアント shall `await api.v1.xxx.$post({...})` のような RPC スタイルの呼び出しで API を実行する
3. The クライアント shall fetch 関数を直接使用しない（HonoRPC 経由のみ）
4. The クライアント shall API のリクエスト・レスポンスに対して TypeScript の型推論が効く

### Requirement 2: アイランドコンポーネントによる API 実行画面
**Objective:** 開発者として、HonoX のアイランドアーキテクチャを活用したインタラクティブな API 実行画面を利用したい。SSR + クライアントハイドレーションの技術検証を行うため。

#### Acceptance Criteria
1. The API実行画面 shall `$` プレフィックス付きのアイランドコンポーネントとして実装される
2. The API実行画面 shall ユーザー操作により HonoRPC 経由で API を呼び出し、結果を画面に表示する
3. The API実行画面 shall Bearer 認証不要の API エンドポイントを呼び出す（RPC 検証用）
4. The API実行画面 shall DaisyUI 管理画面レイアウト内に配置される
5. The API実行画面 shall DaisyUI コンポーネント（ボタン、カード、アラート等）を用いて操作 UI と結果表示を構成する
