import { createRoute } from 'honox/factory'

export default createRoute((c) => {
  return c.render(
    <div>
      <title>Dashboard</title>
      <h1 class="text-2xl font-bold mb-6">Dashboard</h1>

      {/* Stats */}
      <div class="stats stats-vertical lg:stats-horizontal shadow w-full mb-6">
        <div class="stat">
          <div class="stat-title">Total Users</div>
          <div class="stat-value">1,024</div>
          <div class="stat-desc">+12% from last month</div>
        </div>
        <div class="stat">
          <div class="stat-title">API Requests</div>
          <div class="stat-value text-primary">8,432</div>
          <div class="stat-desc">Last 24 hours</div>
        </div>
        <div class="stat">
          <div class="stat-title">Uptime</div>
          <div class="stat-value text-secondary">99.9%</div>
          <div class="stat-desc">Last 30 days</div>
        </div>
        <div class="stat">
          <div class="stat-title">Response Time</div>
          <div class="stat-value">42ms</div>
          <div class="stat-desc">Average (p50)</div>
        </div>
      </div>

      {/* Cards */}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <h2 class="card-title">HonoX + SSR</h2>
            <p>Server-side rendering with HonoX file-based routing and island architecture.</p>
          </div>
        </div>
        <div class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <h2 class="card-title">DaisyUI Components</h2>
            <p>UI components powered by DaisyUI v5 with Tailwind CSS v4 integration.</p>
          </div>
        </div>
        <div class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <h2 class="card-title">OpenAPI + Bearer Auth</h2>
            <p>Type-safe API endpoints with hono-openapi, Zod v4 validation, and Bearer token authentication.</p>
          </div>
        </div>
        <div class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <h2 class="card-title">HonoRPC Client</h2>
            <p>Type-safe API calls from island components using HonoRPC hc() client.</p>
          </div>
        </div>
      </div>
    </div>
  )
})
