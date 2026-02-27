import type { Task } from '../../schemas/task'

export const tasks: Task[] = [
  { id: '1', title: 'API設計', description: 'OpenAPIスキーマを定義する', status: 'done', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: '2', title: 'フロントエンド実装', description: 'HonoXでSSRページを作成する', status: 'in_progress', createdAt: '2026-01-15T00:00:00.000Z' },
  { id: '3', title: 'デプロイ設定', description: 'Cloudflare Workersへのデプロイを設定する', status: 'todo', createdAt: '2026-02-01T00:00:00.000Z' },
]
