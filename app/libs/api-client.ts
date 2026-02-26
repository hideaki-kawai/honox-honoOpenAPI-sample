import { hc } from 'hono/client'
import type { AppType } from '../apis'

const API_BASE = '/api'

export const createClient = (headers?: Record<string, string>) =>
  hc<AppType>(API_BASE, headers ? { headers } : {})
