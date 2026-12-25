import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import type { DB } from '../db.js'
import type { Config } from '../config.js'
import { ApiError, success, done } from '../http.js'

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string }
    user: { sub: string }
  }
}
const username = z
  .string()
  .trim()
  .regex(/^[\p{L}\p{N}_-]{2,24}$/u)
const email = z.email().max(254).toLowerCase()
const password = z
  .string()
  .min(8)
  .max(72)
  .refine((s) => !bcrypt.truncates(s))
const register = z.strictObject({ username, email, password })
const login = z.strictObject({
  account: z.string().trim().min(1).max(254),
  password: z
    .string()
    .min(1)
    .max(72)
    .refine((s) => !bcrypt.truncates(s)),
})
const user = z.object({ id: z.number().int(), username, email })
const denied = () => new ApiError(401, 'UNAUTHORIZED', '请重新登录')
export const owner = (req: FastifyRequest) => Number(req.user.sub)
export function protect(app: FastifyInstance, db: DB) {
  const exists = db.prepare('SELECT 1 FROM users WHERE id=?')
  app.addHook('onRequest', async (req) => {
    try {
      await req.jwtVerify({ onlyCookie: true })
    } catch {
      throw denied()
    }
    if (!exists.get(owner(req))) throw denied()
  })
  app.get('/auth/me', async (req) =>
    success(user, db.prepare('SELECT id,username,email FROM users WHERE id=?').get(owner(req))),
  )
}

export function auth(app: FastifyInstance, db: DB, cfg: Config) {
  const cookie = {
    httpOnly: true,
    secure: cfg.COOKIE_SECURE,
    sameSite: 'lax' as const,
    path: '/api',
  }
  const cost = cfg.NODE_ENV === 'test' ? 4 : 12
  const dummy = bcrypt.hashSync('unused', cost)
  const limited = { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }
  app.post('/auth/register', limited, async (req, reply) => {
    const { username, email, password } = register.parse(req.body)
    const hash = await bcrypt.hash(password, cost)
    const row = db
      .prepare(
        'INSERT INTO users(username,email,password_hash) VALUES(?,?,?) RETURNING id,username,email',
      )
      .get(username, email, hash)
    const result = success(user, row)
    reply
      .code(201)
      .setCookie('session', await reply.jwtSign({ sub: String(result.data.id) }), cookie)
    return result
  })
  app.post('/auth/login', limited, async (req, reply) => {
    const { account, password } = login.parse(req.body)
    const row = db
      .prepare('SELECT id,username,email,password_hash FROM users WHERE email=? OR username=?')
      .get(account, account) as { id: number; password_hash: string } | undefined
    const valid = await bcrypt.compare(password, row?.password_hash ?? dummy)
    if (!row || !valid) throw new ApiError(401, 'LOGIN_FAILED', '账号或密码错误')
    reply.setCookie('session', await reply.jwtSign({ sub: String(row.id) }), cookie)
    return success(user, row)
  })
  app.post('/auth/logout', async (_req, reply) => {
    reply.clearCookie('session', cookie)
    return done()
  })
}
