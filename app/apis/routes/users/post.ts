import { Hono } from 'hono'
import type { Env } from 'hono'
import { describeRoute, resolver, validator } from 'hono-openapi'
import { userSchema, createUserSchema } from '../../schemas/user'
import type { User } from '../../schemas/user'
import { users } from './data'

const route = new Hono<Env>().post(
  '/',
  describeRoute({
    tags: ['users'],
    summary: 'Create user',
    description: 'Creates a new user',
    security: [{ Bearer: [] }],
    responses: {
      201: {
        description: 'User created',
        content: { 'application/json': { schema: resolver(userSchema) } },
      },
    },
  }),
  validator('json', createUserSchema),
  (c) => {
    const body = c.req.valid('json')
    const newUser: User = {
      id: String(users.length + 1),
      name: body.name,
      email: body.email,
      createdAt: new Date().toISOString(),
    }
    users.push(newUser)
    return c.json(newUser, 201)
  }
)

export default route
