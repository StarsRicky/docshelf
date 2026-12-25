import { randomBytes } from 'node:crypto'
import { z } from 'zod'

const settings = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  JWT_SECRET: z
    .string()
    .min(32)
    .refine((s) => !s.startsWith('replace_') && new Set(s).size >= 10),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^[1-9]\d{0,3}[smhd]$/)
    .default('2h'),
  DATABASE_PATH: z.string().trim().min(1).default('data/docshelf.db'),
  CORS_ORIGIN: z
    .url({ protocol: /^https?$/ })
    .refine((s) => URL.canParse(s) && new URL(s).origin === s)
    .default('http://localhost:5173'),
  COOKIE_SECURE: z.enum(['true', 'false']).transform((v) => v === 'true'),
})
export function config(env: NodeJS.ProcessEnv = process.env) {
  const prod = env.NODE_ENV === 'production'
  const result = settings.safeParse({
    ...env,
    JWT_SECRET: env.JWT_SECRET ?? (prod ? undefined : randomBytes(32).toString('hex')),
    COOKIE_SECURE: env.COOKIE_SECURE ?? String(prod),
  })
  if (!result.success)
    throw new Error(
      'Invalid configuration: ' + result.error.issues.map((i) => i.path.join('.')).join(', '),
    )
  const cfg = result.data
  if (prod && (!cfg.COOKIE_SECURE || !cfg.CORS_ORIGIN.startsWith('https://')))
    throw new Error('Production requires Secure cookies and HTTPS CORS_ORIGIN')
  return cfg
}
export type Config = ReturnType<typeof config>
