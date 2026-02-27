# Product Overview

HonoX + Hono + Cloudflare Workers で構築されたフルスタック Web アプリケーション。管理画面（フロントエンド）と OpenAPI 準拠の API（バックエンド）を単一リポジトリ・単一ワーカーで提供する。

## Core Capabilities

1. **OpenAPI スキーマ生成・提供** — 最重要機能。hono-openapi による型安全な API 定義から OpenAPI JSON スキーマと Swagger UI を自動生成
2. **管理画面 (SSR + Islands)** — HonoX のファイルベースルーティングとアイランドアーキテクチャによる DaisyUI ベースの管理 UI
3. **HonoRPC 型安全クライアント** — `hc<AppType>()` によるフロントエンドからの型安全な API 呼び出し（fetch 直接使用禁止）
4. **フォームバリデーション** — Conform（`parseWithZod`）でバックエンドと同じ Zod スキーマをクライアントサイドで再利用
5. **エッジデプロイ** — Cloudflare Workers 上で動作し、低レイテンシでグローバルに配信

## Target Use Cases

- API ファーストなサービスのバックエンド構築と OpenAPI ドキュメント提供
- 管理画面やダッシュボードの SSR ベース UI 提供
- Cloudflare Workers エコシステム（KV, R2, D1 等）を活用したエッジアプリケーション

## Value Proposition

- **フロントエンドとバックエンドの明確な分離**: 管理画面は HonoX（SSR + Islands）、外部 API は素の Hono + OpenAPI、内部 API は HonoX AppFile + HonoRPC で、それぞれの強みを活かす設計
- **型安全性の一貫性**: Zod v4 スキーマをバックエンド（バリデーション + OpenAPI）とフロントエンド（Conform バリデーション + HonoRPC）で共有
- **シングルリポジトリ**: フロント HonoX とバック Hono が同じ Hono ランタイム上で動き、1つの Workers にデプロイされるためモノレポ不要
- **軽量・高速**: Hono の軽量フレームワーク特性と Cloudflare Workers のエッジ実行による高パフォーマンス

---
_Focus on patterns and purpose, not exhaustive feature lists_
