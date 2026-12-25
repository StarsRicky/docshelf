import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import cookie from '@fastify/cookie'
import jwt from '@fastify/jwt'
import { ZodError } from 'zod'
import { config } from './config.js'
import { openDB } from './db.js'
import { ApiError, done } from './http.js'
import { auth, protect } from './modules/auth.js'
import { documents } from './modules/documents.js'
import { taxonomy } from './modules/taxonomy.js'

export function buildApp(cfg = config()) {
  const db = openDB(cfg.DATABASE_PATH)
  const app = Fastify({
    bodyLimit: 1024 * 1024,
    trustProxy: (_address, hop) => cfg.NODE_ENV === 'production' && hop === 0,
    logger: cfg.NODE_ENV !== 'test',
    logController: new Fastify.LogController({ disableRequestLogging: true }),
  })
  app.addHook('onClose', async () => db.close())
  app.addHook('onRequest', async (req, reply) => {
    reply.header('Cache-Control', 'no-store')
    if (req.headers.origin && req.headers.origin !== cfg.CORS_ORIGIN)
      throw new ApiError(403, 'ORIGIN', '来源不允许')
  })
  app.register(cors, {
    origin: cfg.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  })
  app.register(helmet)
  app.register(rateLimit, { global: false })
  app.register(cookie)
  app.register(jwt, {
    secret: cfg.JWT_SECRET,
    cookie: { cookieName: 'session', signed: false },
    sign: { expiresIn: cfg.JWT_EXPIRES_IN },
  })
  app.setErrorHandler((err: Error & { code?: string; statusCode?: number }, req, reply) => {
    let error: ApiError
    if (err instanceof ApiError) error = err
    else if (err instanceof ZodError)
      error = new ApiError(400, 'VALIDATION_ERROR', '请求参数不合法，请检查填写内容')
    else if (err.code === 'SQLITE_CONSTRAINT_UNIQUE')
      error = new ApiError(
        409,
        'CONFLICT',
        req.url.startsWith('/api/auth/') ? '用户名或邮箱已注册' : '名称已存在',
      )
    else if (err.statusCode === 429)
      error = new ApiError(429, 'RATE_LIMIT', '操作过于频繁，请稍后再试')
    else if (err.statusCode === 413) error = new ApiError(413, 'TOO_LARGE', '请求不能超过 1 MiB')
    else if (err.statusCode && err.statusCode < 500)
      error = new ApiError(err.statusCode, 'BAD_REQUEST', '请求格式不正确')
    else {
      req.log.error(
        { route: req.routeOptions.url, type: err.name, code: err.code },
        'Request failed',
      )
      error = new ApiError(500, 'INTERNAL', '服务暂时不可用')
    }
    return reply.code(error.status).send({ error: { code: error.code, message: error.message } })
  })
  app.setNotFoundHandler((_req, reply) =>
    reply.code(404).send({ error: { code: 'NOT_FOUND', message: '接口不存在' } }),
  )
  app.register(
    async (api) => {
      api.get('/health', async () => {
        db.prepare('SELECT 1').get()
        return done()
      })
      auth(api, db, cfg)
      api.register(async (secured) => {
        protect(secured, db)
        taxonomy(secured, db)
        documents(secured, db)
      })
    },
    { prefix: '/api' },
  )
  return app
}
