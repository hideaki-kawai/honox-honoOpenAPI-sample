import { Hono } from 'hono'
import type { Env } from 'hono'
import { describeRoute, resolver } from 'hono-openapi'
import { z } from 'zod'

const responseSchema = z.object({
  status: z.literal('ok'),
})

const route = new Hono<Env>().get(
  '/',
  describeRoute({
    tags: ['health'],
    summary: 'Health check',
    description: 'Returns the health status of the API',
    responses: {
      200: {
        description: 'API is healthy',
        content: { 'application/json': { schema: resolver(responseSchema) } },
      },
    },
  }),
  (c) => {
    return c.json({ status: 'ok' }, 200)
  }
)

export default route
