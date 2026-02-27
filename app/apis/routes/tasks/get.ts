import { Hono } from 'hono'
import type { Env } from 'hono'
import { describeRoute, resolver, validator } from 'hono-openapi'
import { taskSchema, tasksQuerySchema } from '../../schemas/task'
import { tasks } from './data'
import { z } from 'zod'

const route = new Hono<Env>().get(
  '/',
  describeRoute({
    tags: ['tasks'],
    summary: 'List tasks',
    description: 'Returns a paginated list of tasks',
    security: [{ Bearer: [] }],
    responses: {
      200: {
        description: 'List of tasks',
        content: { 'application/json': { schema: resolver(z.array(taskSchema)) } },
      },
    },
  }),
  validator('query', tasksQuerySchema),
  (c) => {
    const { limit, offset } = c.req.valid('query')
    const result = tasks.slice(offset, offset + limit)
    return c.json(result)
  }
)

export default route
