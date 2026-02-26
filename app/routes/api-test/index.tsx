import { createRoute } from 'honox/factory'
import ApiTest from './$api-test'
import UserForm from './$user-form'

export default createRoute((c) => {
  return c.render(
    <div>
      <title>API Test</title>
      <h1 class="text-2xl font-bold mb-6">API Test</h1>
      <p class="mb-4 text-base-content/70">
        HonoRPC <code>hc()</code> クライアントによる型安全な API 呼び出しのデモ
      </p>
      <div class="space-y-6">
        <ApiTest />
        <UserForm />
      </div>
    </div>
  )
})
