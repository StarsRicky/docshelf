import { randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import type { DB } from '../db.js'
import { ApiError, done, idSchema, missing, named, resourceId, success } from '../http.js'
import { owner } from './auth.js'

const status = z.enum(['draft', 'published'])
const id = z.number().int().positive()
const body = z.strictObject({
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().max(300).default(''),
  content: z.string().max(200000).default(''),
  status: status.default('draft'),
  category_id: id.nullable().default(null),
  tag_ids: z
    .array(id)
    .max(30)
    .refine((ids) => new Set(ids).size === ids.length)
    .default([]),
})
const filters = z.strictObject({
  page: idSchema.max(1000000).default(1),
  pageSize: idSchema.max(50).default(9),
  q: z.string().trim().max(120).optional(),
  status: status.optional(),
  category_id: idSchema.optional(),
  tag_id: idSchema.optional(),
  sort: z.enum(['asc', 'desc']).default('desc'),
})
const card = z.object({
  id,
  user_id: id,
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  status,
  category_id: id.nullable(),
  category_name: z.string().nullable(),
  tags: z
    .string()
    .transform((s) => JSON.parse(s))
    .pipe(z.array(named)),
  created_at: z.iso.datetime(),
  updated_at: z.iso.datetime(),
  published_at: z.iso.datetime().nullable(),
})
const detail = card.extend({ content: z.string() })
const listing = z.object({
  items: z.array(card),
  page: id,
  pageSize: id,
  total: z.int().nonnegative(),
  totalPages: z.int().nonnegative(),
})
const columns = `d.id,d.user_id,d.title,d.slug,d.summary,d.status,d.category_id,
 d.created_at,d.updated_at,d.published_at,c.name AS category_name,
 (SELECT json_group_array(json_object('id',t.id,'name',t.name) ORDER BY t.name)
 FROM document_tags dt JOIN tags t ON t.id=dt.tag_id AND t.user_id=dt.user_id
 WHERE dt.document_id=d.id AND dt.user_id=d.user_id) AS tags`
const source =
  ' FROM documents d LEFT JOIN categories c ON c.id=d.category_id AND c.user_id=d.user_id '

function list(db: DB, user: number, query: z.infer<typeof filters>) {
  const { q, status, category_id, tag_id, page, pageSize, sort } = query
  const conditions = ['d.user_id=?']
  const values: (number | string)[] = [user]
  if (q) {
    conditions.push('(instr(lower(d.title),lower(?))>0 OR instr(lower(d.summary),lower(?))>0)')
    values.push(q, q)
  }
  if (status) {
    conditions.push('d.status=?')
    values.push(status)
  }
  if (category_id) {
    conditions.push('d.category_id=?')
    values.push(category_id)
  }
  if (tag_id) {
    conditions.push(
      'EXISTS (SELECT 1 FROM document_tags dt WHERE dt.document_id=d.id AND dt.user_id=d.user_id AND dt.tag_id=?)',
    )
    values.push(tag_id)
  }
  const where = ' WHERE ' + conditions.join(' AND ')
  const total = db
    .prepare('SELECT count(*) FROM documents d' + where)
    .pluck()
    .get(...values) as number
  const order = sort === 'asc' ? 'ASC' : 'DESC'
  const items = db
    .prepare(
      'SELECT ' +
        columns +
        source +
        where +
        ` ORDER BY d.updated_at ${order},d.id ${order} LIMIT ? OFFSET ?`,
    )
    .all(...values, pageSize, (page - 1) * pageSize)
  return success(listing, { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}

export function documents(app: FastifyInstance, db: DB) {
  const get = db.prepare(
    'SELECT ' + columns + ',d.content' + source + 'WHERE d.id=? AND d.user_id=?',
  )
  const read = (user: number, id: number) => {
    const row = get.get(id, user)
    if (!row) throw missing()
    return success(detail, row)
  }
  const category = db.prepare('SELECT 1 FROM categories WHERE id=? AND user_id=?')
  const tag = db.prepare('SELECT 1 FROM tags WHERE id=? AND user_id=?')
  const link = db.prepare('INSERT INTO document_tags(document_id,user_id,tag_id) VALUES(?,?,?)')
  const unlink = db.prepare('DELETE FROM document_tags WHERE document_id=? AND user_id=?')
  const publish = `status=@status, updated_at=@now,
 published_at=CASE WHEN @status='published' THEN coalesce(published_at,@now) ELSE NULL END`
  const update = db.prepare(`UPDATE documents SET title=@title, summary=@summary, content=@content,
 category_id=@category_id,${publish} WHERE id=@id AND user_id=@user`)
  const insert =
    db.prepare(`INSERT INTO documents(user_id,title,slug,summary,content,status,category_id,published_at,created_at,updated_at)
 VALUES(@user,@title,@slug,@summary,@content,@status,@category_id,@published_at,@now,@now)`)
  const save = db.transaction((user: number, input: z.infer<typeof body>, id?: number) => {
    const { tag_ids, ...fields } = input
    if (
      (fields.category_id && !category.get(fields.category_id, user)) ||
      tag_ids.some((t) => !tag.get(t, user))
    ) {
      throw new ApiError(400, 'INVALID_RELATION', '分类或标签不可用，请刷新后重试')
    }
    const now = new Date().toISOString()
    if (id !== undefined) {
      if (!update.run({ ...fields, user, id, now }).changes) throw missing()
      unlink.run(id, user)
    } else {
      const prefix = fields.title
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .slice(0, 48)
      id = Number(
        insert.run({
          ...fields,
          user,
          now,
          slug: prefix + '-' + randomUUID(),
          published_at: fields.status === 'published' ? now : null,
        }).lastInsertRowid,
      )
    }
    for (const t of tag_ids) link.run(id, user, t)
    return read(user, id)
  })
  app.get('/documents', async (req) => list(db, owner(req), filters.parse(req.query)))
  app.post('/documents', async (req, reply) => {
    const result = save(owner(req), body.parse(req.body))
    reply.code(201)
    return result
  })
  app.get('/documents/:id', async (req) => read(owner(req), resourceId(req.params)))
  app.put('/documents/:id', async (req) =>
    save(owner(req), body.parse(req.body), resourceId(req.params)),
  )
  app.patch('/documents/:id/status', async (req) => {
    const user = owner(req),
      id = resourceId(req.params)
    const input = z.strictObject({ status }).parse(req.body)
    if (
      !db
        .prepare(`UPDATE documents SET ${publish} WHERE id=@id AND user_id=@user`)
        .run({ ...input, id, user, now: new Date().toISOString() }).changes
    )
      throw missing()
    return read(user, id)
  })
  app.delete('/documents/:id', async (req) => {
    if (
      !db
        .prepare('DELETE FROM documents WHERE id=? AND user_id=?')
        .run(resourceId(req.params), owner(req)).changes
    )
      throw missing()
    return done()
  })
}
