import { createRoute } from 'honox/factory'
import Card from '../components/card'
import Stat from '../components/stat'

export default createRoute((c) => {
  return c.render(
    <div>
      <title>Dashboard</title>
      <h1 class="text-2xl font-bold mb-6">Dashboard</h1>

      {/* Stats */}
      <div class="stats stats-vertical lg:stats-horizontal shadow w-full mb-6">
        <Stat title="Total Users" value="1,024" desc="+12% from last month" />
        <Stat title="API Requests" value="8,432" desc="Last 24 hours" valueClass="text-primary" />
        <Stat title="Uptime" value="99.9%" desc="Last 30 days" valueClass="text-secondary" />
        <Stat title="Response Time" value="42ms" desc="Average (p50)" />
      </div>

      {/* Cards */}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="HonoX + SSR">
          <p>Server-side rendering with HonoX file-based routing and island architecture.</p>
        </Card>
        <Card title="DaisyUI Components">
          <p>UI components powered by DaisyUI v5 with Tailwind CSS v4 integration.</p>
        </Card>
        <Card title="OpenAPI + Bearer Auth">
          <p>Type-safe API endpoints with hono-openapi, Zod v4 validation, and Bearer token authentication.</p>
        </Card>
        <Card title="HonoRPC Client">
          <p>Type-safe API calls from island components using HonoRPC hc() client.</p>
        </Card>
      </div>
    </div>
  )
})
