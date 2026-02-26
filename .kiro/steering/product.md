# Product Overview

HonoX + Hono + Cloudflare Workers で構築されたフルスタック Web アプリケーション。管理画面（フロントエンド）と OpenAPI 準拠の API（バックエンド）を単一リポジトリで提供する。

## Core Capabilities

1. **OpenAPI スキーマ生成・提供** — 最重要機能。型安全な API 定義から OpenAPI JSON スキーマとドキュメント UI を自動生成
2. **管理画面 (SSR + Islands)** — HonoX のファイルベースルーティングとアイランドアーキテクチャによる軽量な管理 UI
3. **エッジデプロイ** — Cloudflare Workers 上で動作し、低レイテンシでグローバルに配信

## Target Use Cases

- API ファーストなサービスのバックエンド構築と OpenAPI ドキュメント提供
- 管理画面やダッシュボードの SSR ベース UI 提供
- Cloudflare Workers エコシステム（KV, R2, D1 等）を活用したエッジアプリケーション

## Value Proposition

- **フロントエンドとバックエンドの明確な分離**: 管理画面は HonoX（SSR + Islands）、API は素の Hono + OpenAPI で、それぞれの強みを活かす設計
- **型安全性の一貫性**: Zod + OpenAPI による API スキーマと TypeScript strict モードで、フルスタック全体の型安全を実現
- **軽量・高速**: Hono の軽量フレームワーク特性と Cloudflare Workers のエッジ実行による高パフォーマンス

---
_Focus on patterns and purpose, not exhaustive feature lists_
