import { Hono } from 'hono'
import type { Env } from 'hono'
import { describeRoute, resolver, validator } from 'hono-openapi'
import { taskSchema, createTaskSchema } from '../../schemas/task'
import type { Task } from '../../schemas/task'
import { tasks } from './data'

const route = new Hono<Env>().post(
  '/',
  describeRoute({
    tags: ['tasks'],
    summary: 'Create task',
    description: 'Creates a new task',
    security: [{ Bearer: [] }],
    responses: {
      201: {
        description: 'Task created',
        content: { 'application/json': { schema: resolver(taskSchema) } },
      },
    },
  }),
  validator('json', createTaskSchema),
  (c) => {
    const body = c.req.valid('json')
    const newTask: Task = {
      id: String(tasks.length + 1),
      title: body.title,
      description: body.description,
      status: body.status,
      createdAt: new Date().toISOString(),
    }
    tasks.push(newTask)
    return c.json(newTask, 201)
  }
)

export default route
