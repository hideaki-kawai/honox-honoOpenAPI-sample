import { Hono } from 'hono'
import type { Env } from 'hono'
import { swaggerUI } from '@hono/swagger-ui'
import { openAPIRouteHandler } from 'hono-openapi'
import { bearerAuth } from 'hono/bearer-auth'

import healthGetRoute from './routes/health/get'
import tasksGetRoute from './routes/tasks/get'
import tasksPostRoute from './routes/tasks/post'

const api = new Hono<Env>()

// Bearer token (PoC)
const BEARER_TOKEN = 'honox-poc-token-2026'

// Bearer auth middleware for protected routes
api.use('/v1/*', bearerAuth({ token: BEARER_TOKEN }))

// OpenAPI JSON
api.get(
  '/docs/openapi.json',
  openAPIRouteHandler(api, {
    documentation: {
      openapi: '3.0.0',
      info: {
        title: 'HonoX PoC API',
        version: '1.0.0',
        description: 'OpenAPI compliant API with Bearer authentication',
      },
      servers: [{ url: '/api' }],
      tags: [
        { name: 'health', description: 'Health check' },
        { name: 'tasks', description: 'Task management' },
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
api.get('/docs', swaggerUI({ url: '/api/docs/openapi.json' }))

// Route registration
export const routes = api
  .route('/health', healthGetRoute)
  .route('/v1/tasks', tasksGetRoute)
  .route('/v1/tasks', tasksPostRoute)

export default api

/** HonoRPC type definition */
export type AppType = typeof routes
