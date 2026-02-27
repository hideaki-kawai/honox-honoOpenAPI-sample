import { hc } from 'hono/client'
import type { AppType } from '../apis'
import type { AdminApiType } from '../routes/rpc/admin'

const API_BASE = '/api'

// 外部 API クライアント（health, tasks 等）
export const createClient = (headers?: Record<string, string>) =>
  hc<AppType>(API_BASE, headers ? { headers } : {})

// 内部 API クライアント（認証不要、リソース追加しても変更不要）
export const adminClient = hc<AdminApiType>('/rpc/admin')
