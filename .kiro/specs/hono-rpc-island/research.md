# Research & Design Decisions

## Summary
- **Feature**: `hono-rpc-island`
- **Discovery Scope**: Extension（既存 API + レイアウトへの統合）
- **Key Findings**:
  - HonoRPC の `hc<AppType>(baseUrl)` はブラウザ側で動作し、型安全な API 呼び出しが可能
  - `AppType` は `import type` でインポートするため、サーバーコードがクライアントバンドルに漏れない
  - HonoX アイランドコンポーネント（`$` プレフィックス）は `hono/jsx` の `useState` でクライアント状態を管理する

## Research Log

### HonoRPC クライアント（hc）のブラウザ利用
- **Context**: アイランドコンポーネント（クライアント側）から HonoRPC で API を呼び出す方法
- **Sources Consulted**: Context7 /honojs/website（RPC ガイド、Best Practices）
- **Findings**:
  - `import { hc } from 'hono/client'` でクライアントを import
  - `import type { AppType } from '../apis'` で型のみをインポート（`import type` によりランタイムコードはバンドルされない）
  - `const client = hc<AppType>('/api')` でベース URL を指定して初期化
  - `client.health.$get()` のように `.route()` チェーンのパス構造がそのまま型として反映される
  - レスポンスは `Response` オブジェクト。`.json()` で型付きデータを取得
  - `hc` は内部で `fetch` を使用するが、開発者は直接 `fetch` を書かない
- **Implications**: アイランドコンポーネント内で `hc<AppType>('/api')` を呼び出し、RPC スタイルで API を実行する

### HonoX アイランドコンポーネントのパターン
- **Context**: `$` プレフィックス付きコンポーネントの実装パターン
- **Sources Consulted**: 既存コードベース `app/routes/$counter.tsx`
- **Findings**:
  - `export default function ComponentName()` で公開
  - `useState` は `hono/jsx` から import
  - クライアント側でハイドレーションされ、インタラクティブに動作
  - 親ルートファイルから `import Component from './$component'` で使用
- **Implications**: 既存パターン（`$counter.tsx`）に従い、`$apiTest.tsx` としてアイランドコンポーネントを作成

### 認証不要エンドポイントの選定
- **Context**: RPC 検証用に Bearer 認証なしで呼び出せるエンドポイントが必要
- **Sources Consulted**: openapi-bearer-api 設計書
- **Findings**:
  - `/health` エンドポイントは認証不要で設計済み
  - Bearer 認証は `/v1/*` パスにのみ適用
  - ヘルスチェック（GET /api/health）が RPC 検証に最適
- **Implications**: ヘルスチェックエンドポイントを RPC 検証のデモ対象とする

## Design Decisions

### Decision: hc() の初期化場所
- **Context**: `hc<AppType>()` をどこで初期化するか
- **Alternatives Considered**:
  1. アイランドコンポーネント内で毎回 `hc()` を呼び出す
  2. 共有モジュールで `hc()` インスタンスをエクスポートし各コンポーネントで import
- **Selected Approach**: アイランドコンポーネント内で直接 `hc()` を呼び出す
- **Rationale**: PoC として最もシンプル。共有モジュール化は将来的な拡張ポイント
- **Trade-offs**: 複数コンポーネントで使う場合に重複するが、PoC では1コンポーネントのみ

### Decision: RPC 検証対象エンドポイント
- **Context**: Bearer 認証なしで呼べるエンドポイントが必要
- **Selected Approach**: `/api/health`（GET）を検証対象とする
- **Rationale**: openapi-bearer-api で認証不要として設計済み。追加実装不要

## Risks & Mitigations
- `AppType` の import パスがビルド環境で解決できるか — `import type` なのでビルドエラーにならない想定。Vite の設定で確認
- `hc()` のベース URL がデプロイ先で正しく動作するか — 相対パス `/api` を使用することで環境非依存

## References
- [Hono RPC](https://hono.dev/docs/guides/rpc) — HonoRPC ドキュメント
- [Hono Best Practices](https://hono.dev/docs/guides/best-practices) — チェーンパターンと型エクスポート
- [DaisyUI Components](https://daisyui.com/components/) — UI コンポーネントリファレンス
