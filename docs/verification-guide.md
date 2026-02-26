# 動作確認ガイド

## 起動方法

```bash
pnpm dev
```

ブラウザで http://localhost:5173 を開く。

---

## 1. 管理画面レイアウト（DaisyUI Drawer）

### デスクトップ（1024px 以上）

- サイドバーが常時表示されている
- サイドバーに「HonoX Admin」タイトル、「Dashboard」「API Test」メニューがある
- ナビバーに「Admin Dashboard」が表示されている

### モバイル（1024px 未満）

- サイドバーは非表示
- ナビバー左のハンバーガーアイコン（☰）をクリックするとサイドバーがスライドイン
- オーバーレイをクリックするとサイドバーが閉じる

---

## 2. Dashboard ページ（`/`）

- Stats コンポーネントに 4 つの統計値が表示される（Total Users, Active Sessions, API Calls, Uptime）
- 4 つの Card コンポーネントが表示される（HonoX + SSR, DaisyUI, OpenAPI + Bearer, HonoRPC）

---

## 3. API Test ページ（`/api-test`）

- サイドバーの「API Test」をクリックして遷移
- 「Call /api/health」ボタンをクリック
- Loading スピナーが表示された後、レスポンス JSON `{"status": "ok"}` が表示される

---

## 4. OpenAPI / Swagger UI

### Swagger UI

- http://localhost:5173/api/docs を開く
- API ドキュメントが表示される（Health check, User management）
- 各エンドポイントの Try it out で動作確認が可能

### OpenAPI JSON

- http://localhost:5173/api/docs/openapi.json を開く
- OpenAPI 3.0.0 準拠の JSON スキーマが返る

---

## 5. API エンドポイント（curl）

### Health Check（認証不要）

```bash
curl http://localhost:5173/api/health
# → {"status":"ok"}
```

### Users 一覧（Bearer 認証必須）

```bash
# 認証なし → 401
curl -i http://localhost:5173/api/v1/users

# 認証あり → 200
curl -H "Authorization: Bearer honox-poc-token-2026" \
  http://localhost:5173/api/v1/users
```

### User 作成（POST）

```bash
curl -X POST \
  -H "Authorization: Bearer honox-poc-token-2026" \
  -H "Content-Type: application/json" \
  -d '{"name":"Dave","email":"dave@example.com"}' \
  http://localhost:5173/api/v1/users
# → 201 Created
```

### ページネーション

```bash
curl -H "Authorization: Bearer honox-poc-token-2026" \
  "http://localhost:5173/api/v1/users?limit=2&offset=1"
```

---

## 6. 型安全性の確認

```bash
npx tsc --noEmit
```

エラーが 0 件であること。`as`・`any`・`unknown` は一切使用していない。
