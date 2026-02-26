import { Hono } from 'hono'
import type { Env } from 'hono'
import { describeRoute, resolver, validator } from 'hono-openapi'
import { userSchema, usersQuerySchema } from '../../schemas/user'
import { users } from './data'
import { z } from 'zod'

const route = new Hono<Env>().get(
  '/',
  describeRoute({
    tags: ['users'],
    summary: 'List users',
    description: 'Returns a paginated list of users',
    security: [{ Bearer: [] }],
    responses: {
      200: {
        description: 'List of users',
        content: { 'application/json': { schema: resolver(z.array(userSchema)) } },
      },
    },
  }),
  validator('query', usersQuerySchema),
  (c) => {
    const { limit, offset } = c.req.valid('query')
    const result = users.slice(offset, offset + limit)
    return c.json(result)
  }
)

export default route
