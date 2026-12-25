import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Folder,
  Plus,
  Pencil,
  Search,
  Tags,
  X,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api, useItems, type Page, type Card, type Status } from './api'
import { Empty, Loading, Failure } from './common'
import { DeleteButton } from './Confirm'

export function Badge({ status }: { status: Status }) {
  return <span className={'badge ' + status}>{status === 'draft' ? '草稿' : '已发布'}</span>
}
export function Labels({ doc }: { doc: Card }) {
  return (
    <div className="labels">
      {doc.tags.map((t) => (
        <span key={t.id}># {t.name}</span>
      ))}
    </div>
  )
}
export const date = (s: string) =>
  new Date(s).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

function DocumentCard({ doc, from }: { doc: Card; from: string }) {
  const url = '/documents/' + doc.id
  return (
    <article className="panel card">
      <div className="flex gap-3 items-center justify-between">
        <span className="folder">
          <Folder />
          <span className="truncate">{doc.category_name || '未分类'}</span>
        </span>
        <Badge status={doc.status} />
      </div>
      <h2>
        <Link className="line-clamp-2" state={{ from }} to={url}>
          {doc.title}
        </Link>
      </h2>
      <p className="line-clamp-2">{doc.summary || '暂无摘要'}</p>
      <Labels doc={doc} />
      <footer>
        <time dateTime={doc.updated_at}>
          <Clock3 />
          {date(doc.updated_at)}
        </time>
        <Link
          className="icon"
          state={{ from }}
          aria-label={'编辑' + doc.title}
          title="编辑"
          to={url + '/edit'}
        >
          <Pencil />
        </Link>
        <DeleteButton path={url} name={doc.title} />
      </footer>
    </article>
  )
}

export function Library() {
  const [params, setParams] = useSearchParams()
  const categories = useItems('categories'),
    tags = useItems('tags')
  const search = params.get('q') ?? ''
  const [text, setText] = useState(search)
  useEffect(() => setText(search), [search])
  useEffect(() => {
    if (search === text.trim()) return
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params)
      if (text.trim()) next.set('q', text.trim())
      else next.delete('q')
      next.delete('page')
      setParams(next, { replace: true })
    }, 320)
    return () => clearTimeout(timer)
  }, [search, text, params, setParams])
  const query = params.toString()
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['documents', 'list', query],
    queryFn: () => api<Page>('/documents?' + query),
  })
  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (key !== 'page') next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  useEffect(() => {
    if (data && data.page > Math.max(data.totalPages, 1)) {
      const next = new URLSearchParams(params)
      next.set('page', String(Math.max(data.totalPages, 1)))
      setParams(next, { replace: true })
    }
  }, [data, params, setParams])
  const reset = () => {
    setText('')
    setParams({}, { replace: true })
  }
  const from = '/' + (query ? '?' + query : '')
  const add = (
    <Link className="btn" to="/documents/new" state={{ from }}>
      <Plus />
      新建文档
    </Link>
  )
  return (
    <>
      <div className="page-head">
        <h1>我的文档 {data && <span className="count">{data.total}</span>}</h1>
        {add}
      </div>
      <section className="panel filters" aria-label="筛选文档">
        <div className="field search">
          <Search />
          <input
            maxLength={120}
            type="search"
            value={text}
            placeholder="搜索标题或摘要"
            aria-label="搜索标题或摘要"
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <select
          className="control"
          aria-label="状态"
          value={params.get('status') ?? ''}
          onChange={(e) => change('status', e.target.value)}
        >
          <option value="">全部状态</option>
          <option value="draft">草稿</option>
          <option value="published">已发布</option>
        </select>
        {(
          [
            ['category_id', '分类', categories, Folder],
            ['tag_id', '标签', tags, Tags],
          ] as const
        ).map(([key, name, items, Icon]) => (
          <div className="select" key={key}>
            <Icon />
            <select
              className="control"
              aria-label={name}
              value={params.get(key) ?? ''}
              onChange={(e) => change(key, e.target.value)}
            >
              <option value="">全部{name}</option>
              {items.data?.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className="select">
          <ArrowDownWideNarrow />
          <select
            className="control"
            aria-label="更新时间排序"
            value={params.get('sort') ?? 'desc'}
            onChange={(e) => change('sort', e.target.value)}
          >
            <option value="desc">最近更新</option>
            <option value="asc">最早更新</option>
          </select>
        </div>
        {query && (
          <button className="icon reset" onClick={reset} title="清空筛选" aria-label="清空筛选">
            <X />
          </button>
        )}
      </section>
      {[categories, tags].map(
        (q, i) => q.error && <Failure key={i} error={q.error} retry={q.refetch} />,
      )}
      {isPending ? (
        <Loading />
      ) : error ? (
        <>
          <Failure error={error} retry={refetch} />
          <button className="btn secondary mt-4" onClick={reset}>
            重置筛选
          </button>
        </>
      ) : !data.items.length ? (
        <Empty>
          <h2>{query ? '没有匹配的文档' : '小窝里还没有文档'}</h2>
          {query ? (
            <button className="text-link" onClick={reset}>
              清空筛选
            </button>
          ) : (
            <p className="muted">点击「新建文档」，写下第一篇笔记。</p>
          )}
        </Empty>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.items.map((doc) => (
            <DocumentCard doc={doc} from={from} key={doc.id} />
          ))}
        </div>
      )}
      {data && data.totalPages > 1 && (
        <nav className="pagination" aria-label="分页">
          <button
            className="btn secondary"
            disabled={data.page === 1}
            aria-label="上一页"
            onClick={() => change('page', String(data.page - 1))}
          >
            <ChevronLeft />
          </button>
          <span>
            {data.page} / {data.totalPages}
          </span>
          <button
            className="btn secondary"
            disabled={data.page >= data.totalPages}
            aria-label="下一页"
            onClick={() => change('page', String(data.page + 1))}
          >
            <ChevronRight />
          </button>
        </nav>
      )}
    </>
  )
}
