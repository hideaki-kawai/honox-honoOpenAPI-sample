import { jsxRenderer } from 'hono/jsx-renderer'
import { Link, Script } from 'honox/server'

export default jsxRenderer(({ children }) => {
  return (
    <html lang="ja" data-theme="light">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
        <Link href="/app/style.css" rel="stylesheet" />
        <Script src="/app/client.ts" async />
      </head>
      <body>
        <div class="drawer lg:drawer-open">
          <input id="drawer-toggle" type="checkbox" class="drawer-toggle" />
          <div class="drawer-content flex flex-col">
            {/* Navbar */}
            <div class="navbar bg-base-300 w-full">
              <div class="flex-none lg:hidden">
                <label for="drawer-toggle" aria-label="open sidebar" class="btn btn-square btn-ghost">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    class="inline-block h-6 w-6 stroke-current"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                </label>
              </div>
              <div class="mx-2 flex-1 px-2 text-lg font-bold">Admin Dashboard</div>
            </div>
            {/* Page content */}
            <main class="p-6">{children}</main>
          </div>
          {/* Sidebar */}
          <div class="drawer-side">
            <label for="drawer-toggle" aria-label="close sidebar" class="drawer-overlay" />
            <aside class="bg-base-200 min-h-full w-80">
              <div class="p-4 text-xl font-bold">HonoX Admin</div>
              <ul class="menu p-4 pt-0">
                <li>
                  <a href="/">Dashboard</a>
                </li>
                <li>
                  <a href="/api-test">API Test</a>
                </li>
                <li>
                  <a href="/api/docs">Swagger UI</a>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </body>
    </html>
  )
})
