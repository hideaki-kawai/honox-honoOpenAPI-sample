import { Hono } from 'hono'
import type { Env } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { createUserSchema, usersQuerySchema } from '../../../apis/schemas/user'
import type { User } from '../../../apis/schemas/user'

const users: User[] = [
  { id: '1', name: 'Alice', email: 'alice@example.com', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: '2', name: 'Bob', email: 'bob@example.com', createdAt: '2026-01-15T00:00:00.000Z' },
  { id: '3', name: 'Charlie', email: 'charlie@example.com', createdAt: '2026-02-01T00:00:00.000Z' },
]

const app = new Hono<Env>()
  .get('/users', zValidator('query', usersQuerySchema), (c) => {
    const { limit, offset } = c.req.valid('query')
    return c.json(users.slice(offset, offset + limit))
  })
  .post('/users', zValidator('json', createUserSchema), (c) => {
    const body = c.req.valid('json')
    const newUser: User = {
      id: String(users.length + 1),
      name: body.name,
      email: body.email,
      createdAt: new Date().toISOString(),
    }
    users.push(newUser)
    return c.json(newUser, 201)
  })

export default app
export type AdminApiType = typeof app
