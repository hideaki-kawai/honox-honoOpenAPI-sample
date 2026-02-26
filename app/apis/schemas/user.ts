import { z } from 'zod'

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  createdAt: z.string(),
})

export const createUserSchema = z.object({
  name: z.string({ error: '名前は必須です' }).min(1, '名前は必須です'),
  email: z.email({ error: '有効なメールアドレスを入力してください' }),
})

export const usersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  offset: z.coerce.number().int().min(0).optional().default(0),
})

export type User = z.infer<typeof userSchema>
export type CreateUser = z.infer<typeof createUserSchema>
