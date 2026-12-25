import { z } from 'zod'
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}
export function missing() {
  return new ApiError(404, 'NOT_FOUND', '找不到该资源')
}
export const idSchema = z.coerce.number().int().positive().safe()
export function resourceId(params: unknown) {
  return z.object({ id: idSchema }).parse(params).id
}
export const named = z.object({ id: z.number().int().positive(), name: z.string() })
export function success<T extends z.ZodType>(schema: T, value: unknown) {
  const result = schema.safeParse(value)
  if (!result.success) throw new Error('Invalid response')
  return { data: result.data, message: 'success' }
}
export function done() {
  return success(z.object({ ok: z.literal(true) }), { ok: true })
}
