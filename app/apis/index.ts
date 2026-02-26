import { Hono } from 'hono'
import type { Env } from 'hono'
import { swaggerUI } from '@hono/swagger-ui'
import { openAPIRouteHandler } from 'hono-openapi'
import { bearerAuth } from 'hono/bearer-auth'

import healthGetRoute from './routes/health/get'
import usersGetRoute from './routes/users/get'
import usersPostRoute from './routes/users/post'

const app = new Hono<Env>()

// Bearer token (PoC)
const BEARER_TOKEN = 'honox-poc-token-2026'

// Bearer auth middleware for protected routes
app.use('/v1/*', bearerAuth({ token: BEARER_TOKEN }))

// OpenAPI JSON
app.get(
  '/docs/openapi.json',
  openAPIRouteHandler(app, {
    documentation: {
      openapi: '3.0.0',
      info: {
        title: 'HonoX PoC API',
        version: '1.0.0',
        description: 'OpenAPI compliant API with Bearer authentication',
      },
      tags: [
        { name: 'health', description: 'Health check' },
        { name: 'users', description: 'User management' },
      ],
      components: {
        securitySchemes: {
          Bearer: {
            type: 'http',
            scheme: 'bearer',
            description: 'Bearer token authentication (PoC)',
          },
        },
      },
    },
  })
)

// Swagger UI
app.get('/docs', swaggerUI({ url: '/api/docs/openapi.json' }))

// Route registration
export const routes = app
  .route('/health', healthGetRoute)
  .route('/v1/users', usersGetRoute)
  .route('/v1/users', usersPostRoute)

export default app

/** HonoRPC type definition */
export type AppType = typeof routes
