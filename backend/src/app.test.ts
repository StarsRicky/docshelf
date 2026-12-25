import { beforeEach, afterEach, it, expect } from 'vitest'
import type { HTTPMethods } from 'fastify'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { buildApp } from './app.js'
import { config } from './config.js'

const settings = config({ NODE_ENV: 'test', DATABASE_PATH: ':memory:' })
let app: ReturnType<typeof buildApp>
beforeEach(() => {
  app = buildApp(settings)
})
afterEach(async () => {
  await app.close()
})
const credentials = (username = 'Alice') => ({
  username,
  email: username + '@example.com',
  password: 'testing123',
})
function request(session = '', method: HTTPMethods = 'GET', path = '/documents', payload?: object) {
  return app.inject({ method, url: '/api' + path, cookies: session ? { session } : {}, payload })
}
async function register(name = 'Alice') {
  const res = await request('', 'POST', '/auth/register', credentials(name))
  expect(res.statusCode).toBe(201)
  expect(res.cookies[0].httpOnly).toBe(true)
  expect(res.json().data).not.toHaveProperty('password_hash')
  return res.cookies[0].value
}
async function create(session: string, path: string, payload: object) {
  const res = await request(session, 'POST', path, payload)
  expect(res.statusCode, res.body).toBe(201)
  return res.json().data.id as number
}
it('health', async () => expect((await request('', 'GET', '/health')).json().data.ok).toBe(true))
it('registers and restores user, clears cookie', async () => {
  const a = await register()
  expect((await request(a, 'GET', '/auth/me')).json().data.username).toBe('Alice')
  expect((await request(a, 'POST', '/auth/logout')).cookies[0].value).toBe('')
})
it('rejects duplicate emails and usernames', async () => {
  await register()
  for (const override of [{ username: 'Bobby' }, { email: 'bob@example.com' }]) {
    expect(
      (await request('', 'POST', '/auth/register', { ...credentials(), ...override })).statusCode,
    ).toBe(409)
  }
})
it('login by email or username and uniform error', async () => {
  await register()
  const login = (account: string, password: string) =>
    request('', 'POST', '/auth/login', { account, password })
  for (const account of ['alice', credentials().email])
    expect((await login(account, credentials().password)).statusCode).toBe(200)
  const bad = await login('Alice', 'badpass1')
  expect(bad.statusCode).toBe(401)
  expect(bad.json()).toEqual((await login('nobody', 'badpass1')).json())
})
it('requires a valid cookie', async () => {
  for (const path of ['/documents', '/tags', '/categories', '/auth/me']) {
    expect((await request('', 'GET', path)).statusCode).toBe(401)
    expect((await request('invalid', 'GET', path)).statusCode).toBe(401)
  }
})
it('creates, updates, publishes and deletes a document', async () => {
  const a = await register(),
    id = await create(a, '/documents', { title: '文档', content: '# 你好' })
  const path = '/documents/' + id
  expect((await request(a, 'GET', path)).json().data).toMatchObject({
    content: '# 你好',
    published_at: null,
  })
  const doc = (await request(a, 'PUT', path, { title: '发布', status: 'published' })).json().data
  expect(doc.published_at).toBeTruthy()
  expect(
    (await request(a, 'PATCH', path + '/status', { status: 'draft' })).json().data.published_at,
  ).toBeNull()
  expect((await request(a, 'DELETE', path)).statusCode).toBe(200)
  expect((await request(a, 'GET', path)).statusCode).toBe(404)
})
it('isolates reads, writes, status, deletion and relations by user', async () => {
  const a = await register(),
    b = await register('Bob')
  const category_id = await create(a, '/categories', { name: '工作' })
  const tag = await create(a, '/tags', { name: '重要' })
  const id = await create(a, '/documents', { title: 'private', category_id, tag_ids: [tag] })
  for (const [list, resource, payload] of [
    ['/documents', id, { title: 'other' }],
    ['/tags', tag, { name: 'other' }],
    ['/categories', category_id, { name: 'other' }],
  ] as const) {
    const path = list + '/' + resource
    const result = (await request(b, 'GET', list)).json().data
    expect(list === '/documents' ? result.items : result).toEqual([])
    expect((await request(b, 'PUT', path, payload)).statusCode).toBe(404)
    expect((await request(b, 'DELETE', path)).statusCode).toBe(404)
  }
  expect((await request(b, 'GET', '/documents/' + id)).statusCode).toBe(404)
  expect(
    (await request(b, 'PATCH', '/documents/' + id + '/status', { status: 'published' })).statusCode,
  ).toBe(404)
  for (const rel of [{ category_id }, { tag_ids: [tag] }]) {
    expect((await request(b, 'POST', '/documents', { title: 'b', ...rel })).statusCode).toBe(400)
  }
  expect((await request(a, 'GET', '/documents/' + id)).json().data).toMatchObject({
    title: 'private',
    status: 'draft',
    category_id,
    tags: [{ id: tag }],
  })
})
it('paginates, searches, filters and sorts', async () => {
  const a = await register()
  const category_id = await create(a, '/categories', { name: '分类' }),
    tag = await create(a, '/tags', { name: '标签' })
  for (const title of ['first', 'second', 'third']) await create(a, '/documents', { title })
  await create(a, '/documents', {
    title: 'last',
    summary: '特别',
    status: 'published',
    category_id,
    tag_ids: [tag],
  })
  const list = async (q: string) => (await request(a, 'GET', '/documents?' + q)).json().data
  expect(await list('page=2&pageSize=2&sort=asc')).toMatchObject({
    items: [{ title: 'third' }, { title: 'last' }],
    total: 4,
    page: 2,
    totalPages: 2,
    pageSize: 2,
  })
  for (const q of [
    'q=LAST',
    'q=' + encodeURIComponent('特别'),
    'category_id=' + category_id,
    'status=published',
    'tag_id=' + tag,
  ])
    expect((await list(q)).items).toMatchObject([{ title: 'last' }])
  expect((await list('status=draft&tag_id=' + tag)).total).toBe(0)
})
it('keeps documents on category removal and updates tag links', async () => {
  const a = await register()
  const category_id = await create(a, '/categories', { name: '笔记' })
  const x = await create(a, '/tags', { name: 'A' }),
    y = await create(a, '/tags', { name: 'B' })
  expect((await request(a, 'POST', '/tags', { name: 'a' })).statusCode).toBe(409)
  const path =
    '/documents/' + (await create(a, '/documents', { title: '测试', category_id, tag_ids: [x, y] }))
  expect((await request(a, 'DELETE', '/categories/' + category_id)).statusCode).toBe(200)
  expect((await request(a, 'GET', path)).json().data).toMatchObject({
    category_id: null,
    tags: [{ id: x }, { id: y }],
  })
  expect((await request(a, 'PUT', path, { title: '测试', tag_ids: [y] })).json().data.tags).toEqual(
    [{ id: y, name: 'B' }],
  )
  await request(a, 'DELETE', '/tags/' + y)
  expect((await request(a, 'GET', path)).json().data.tags).toEqual([])
})
it('rejects invalid parameters and foreign origins, limits login', async () => {
  const a = await register()
  expect((await request(a, 'GET', '/documents?page=0')).statusCode).toBe(400)
  expect((await request(a, 'POST', '/documents', { title: 'x', user_id: 2 })).statusCode).toBe(400)
  expect(
    (await app.inject({ url: '/api/health', headers: { origin: 'https://other.example' } }))
      .statusCode,
  ).toBe(403)
  for (let i = 0; i < 10; i++) await request('', 'POST', '/auth/login', {})
  expect((await request('', 'POST', '/auth/login', {})).statusCode).toBe(429)
})
it('refuses production without a secret', () =>
  expect(() => config({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/))
it('rejects an oversized body and never echoes secrets', async () => {
  const response = await request('', 'POST', '/auth/login', {
    account: 'x',
    password: 'x'.repeat(1024 * 1024),
  })
  expect(response.statusCode).toBe(413)
  expect(response.json().error.code).toBe('TOO_LARGE')
  const login = await request('', 'POST', '/auth/register', credentials())
  expect(login.body).not.toContain(credentials().password)
  expect(login.body).not.toContain(login.cookies[0].value)
})
it('rejects invalid associations on edit without changing data', async () => {
  const a = await register(),
    b = await register('Bob')
  const tag = await create(a, '/tags', { name: 'owner' })
  const other = await create(b, '/tags', { name: 'other' })
  const path = '/documents/' + (await create(a, '/documents', { title: 'kept', tag_ids: [tag] }))
  expect((await request(a, 'PUT', path, { title: 'changed', tag_ids: [other] })).statusCode).toBe(
    400,
  )
  expect((await request(a, 'GET', path)).json().data).toMatchObject({
    title: 'kept',
    tags: [{ id: tag }],
  })
})
it('reopens an existing database without data loss', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'docshelf-'))
  const cfg = { ...settings, DATABASE_PATH: join(dir, 'test.db') }
  await app.close()
  try {
    app = buildApp(cfg)
    const a = await register()
    await create(a, '/documents', { title: 'persist' })
    await app.close()
    app = buildApp(cfg)
    expect((await request(a)).json().data.total).toBe(1)
  } finally {
    await app.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
