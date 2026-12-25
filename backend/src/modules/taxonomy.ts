import { z } from 'zod'
import type { FastifyInstance } from 'fastify'
import type { DB } from '../db.js'
import { named, success, done, missing, resourceId } from '../http.js'
import { owner } from './auth.js'

const input = z.strictObject({ name: z.string().trim().min(1).max(32) })
export function taxonomy(app: FastifyInstance, db: DB) {
  for (const table of ['categories', 'tags'] as const) {
    const path = '/' + table
    const list = db.prepare(`SELECT id,name FROM ${table} WHERE user_id=? ORDER BY name`)
    const create = db.prepare(`INSERT INTO ${table}(user_id,name) VALUES(?,?) RETURNING id,name`)
    const rename = db.prepare(
      `UPDATE ${table} SET name=?,updated_at=? WHERE id=? AND user_id=? RETURNING id,name`,
    )
    const remove = db.prepare(`DELETE FROM ${table} WHERE id=? AND user_id=?`)
    app.get(path, async (req) => success(z.array(named), list.all(owner(req))))
    app.post(path, async (req, reply) => {
      const row = create.get(owner(req), input.parse(req.body).name)
      reply.code(201)
      return success(named, row)
    })
    app.put(path + '/:id', async (req) => {
      const row = rename.get(
        input.parse(req.body).name,
        new Date().toISOString(),
        resourceId(req.params),
        owner(req),
      )
      if (!row) throw missing()
      return success(named, row)
    })
    app.delete(path + '/:id', async (req) => {
      if (!remove.run(resourceId(req.params), owner(req)).changes) throw missing()
      return done()
    })
  }
}
