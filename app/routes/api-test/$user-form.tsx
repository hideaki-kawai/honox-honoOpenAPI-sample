import { useState } from 'hono/jsx'
import { parseWithZod } from '@conform-to/zod/v4'
import { hc } from 'hono/client'
import type { AppType } from '../../apis'
import { createUserSchema } from '../../apis/schemas/user'

const BEARER_TOKEN = 'honox-poc-token-2026'

const client = hc<AppType>('/api', {
  headers: { Authorization: `Bearer ${BEARER_TOKEN}` },
})

type FieldErrors = Record<string, string[] | null>

export default function UserForm() {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [success, setSuccess] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setFieldErrors({})
    setSuccess(null)
    setApiError(null)

    const form = e.target
    if (!(form instanceof HTMLFormElement)) return

    const formData = new FormData(form)
    const result = parseWithZod(formData, { schema: createUserSchema })

    if (result.status !== 'success') {
      setFieldErrors(result.error ?? {})
      return
    }

    setLoading(true)
    try {
      const res = await client.v1.users.$post({ json: result.value })
      const data = await res.json()
      setSuccess(`ユーザー "${data.name}" を作成しました`)
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div class="card bg-base-100 shadow-sm">
      <div class="card-body">
        <h2 class="card-title">Create User（Conform バリデーション）</h2>
        <p class="text-sm text-base-content/70">
          バックエンドと同じ Zod スキーマ（<code>createUserSchema</code>）で即時バリデーション
        </p>

        <form onSubmit={handleSubmit} class="space-y-4 mt-2">
          <fieldset disabled={loading}>
            <div class="form-control w-full">
              <label class="label">
                <span class="label-text">Name</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="名前を入力"
                class={`input input-bordered w-full ${fieldErrors.name ? 'input-error' : ''}`}
              />
              {fieldErrors.name ? (
                <label class="label">
                  <span class="label-text-alt text-error">{fieldErrors.name[0]}</span>
                </label>
              ) : null}
            </div>

            <div class="form-control w-full">
              <label class="label">
                <span class="label-text">Email</span>
              </label>
              <input
                type="email"
                name="email"
                placeholder="email@example.com"
                class={`input input-bordered w-full ${fieldErrors.email ? 'input-error' : ''}`}
              />
              {fieldErrors.email ? (
                <label class="label">
                  <span class="label-text-alt text-error">{fieldErrors.email[0]}</span>
                </label>
              ) : null}
            </div>

            <button type="submit" class="btn btn-secondary mt-2">
              {loading ? <span class="loading loading-spinner loading-sm" /> : null}
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </fieldset>
        </form>

        {apiError ? (
          <div role="alert" class="alert alert-error mt-4">
            <span>{apiError}</span>
          </div>
        ) : null}

        {success ? (
          <div role="alert" class="alert alert-success mt-4">
            <span>{success}</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
