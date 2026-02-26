import { useState } from 'hono/jsx'
import Card from '../../components/card'
import Alert from '../../components/alert'
import { createClient } from '../../libs/api-client'

const client = createClient()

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
      <Card
        title="HonoRPC Health Check"
        actions={
          <button
            class="btn btn-primary"
            onClick={callHealthApi}
            disabled={loading}
          >
            {loading ? <span class="loading loading-spinner loading-sm" /> : null}
            {loading ? 'Calling...' : 'Call /api/health'}
          </button>
        }
      >
        <p>
          <code>client.health.$get()</code> を RPC スタイルで呼び出します。
        </p>
      </Card>

      {/* Error */}
      {error ? <Alert variant="error">{error}</Alert> : null}

      {/* Result */}
      {result ? (
        <Card title="Response">
          <pre class="bg-base-200 p-4 rounded-lg overflow-auto text-sm">
            <code>{JSON.stringify(result, null, 2)}</code>
          </pre>
        </Card>
      ) : null}
    </div>
  )
}
