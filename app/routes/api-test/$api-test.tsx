import { useState } from 'hono/jsx'
import { hc } from 'hono/client'
import type { AppType } from '../../apis'

const client = hc<AppType>('/api')

type HealthResponse = { status: string }

export default function ApiTest() {
  const [result, setResult] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const callHealthApi = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await client.health.$get()
      const data: HealthResponse = await res.json()
      setResult(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div class="space-y-4">
      {/* Action */}
      <div class="card bg-base-100 shadow-sm">
        <div class="card-body">
          <h2 class="card-title">HonoRPC Health Check</h2>
          <p>
            <code>client.health.$get()</code> を RPC スタイルで呼び出します。
          </p>
          <div class="card-actions">
            <button
              class="btn btn-primary"
              onClick={callHealthApi}
              disabled={loading}
            >
              {loading ? <span class="loading loading-spinner loading-sm" /> : null}
              {loading ? 'Calling...' : 'Call /api/health'}
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error ? (
        <div role="alert" class="alert alert-error">
          <span>{error}</span>
        </div>
      ) : null}

      {/* Result */}
      {result ? (
        <div class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <h2 class="card-title">Response</h2>
            <pre class="bg-base-200 p-4 rounded-lg overflow-auto text-sm">
              <code>{JSON.stringify(result, null, 2)}</code>
            </pre>
          </div>
        </div>
      ) : null}
    </div>
  )
}
