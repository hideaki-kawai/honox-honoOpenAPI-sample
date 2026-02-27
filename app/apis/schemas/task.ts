import { z } from 'zod'

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.enum(['todo', 'in_progress', 'done']),
  createdAt: z.string(),
})

export const createTaskSchema = z.object({
  title: z.string({ error: 'タイトルは必須です' }).min(1, 'タイトルは必須です'),
  description: z.string({ error: '説明は必須です' }).min(1, '説明は必須です'),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
})

export const tasksQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  offset: z.coerce.number().int().min(0).optional().default(0),
})

export type Task = z.infer<typeof taskSchema>
export type CreateTask = z.infer<typeof createTaskSchema>
