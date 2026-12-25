import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Folder, Pencil, Send, ArchiveRestore } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { api, client, refresh, useDoc, type Doc } from './api'
import { Badge, Labels, date } from './Library'
import { Loading, Failure } from './common'
import { DeleteButton } from './Confirm'

export function Preview({ content }: { content: string }) {
  return (
    <div className="markdown">
      {content ? (
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            img: ({ src, alt }) =>
              typeof src === 'string' && src.startsWith('https://') ? (
                <img src={src} alt={alt ?? ''} loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="muted">[图片 · {alt || '请使用 HTTPS 链接'}]</span>
              ),
          }}
        >
          {content}
        </Markdown>
      ) : (
        <p className="muted">暂无正文</p>
      )}
    </div>
  )
}
export function Back() {
  const from = useLocation().state?.from || '/'
  return (
    <Link className="text-link" to={from}>
      <ArrowLeft />
      返回文档库
    </Link>
  )
}
export default function Document() {
  const { id } = useParams()
  const { data: doc, isPending, error, refetch } = useDoc(id)
  const from = useLocation().state?.from || '/'
  const navigate = useNavigate()
  const url = '/documents/' + id
  const publish = useMutation({
    mutationFn: () =>
      api<Doc>(url + '/status', 'PATCH', {
        status: doc?.status === 'published' ? 'draft' : 'published',
      }),
    onSuccess: (data) => {
      client.setQueryData(['documents', id], data)
      void refresh()
    },
  })
  if (isPending) return <Loading />
  if (error)
    return (
      <>
        <Back />
        <Failure error={error} retry={refetch} />
      </>
    )
  return (
    <>
      <div className="page-head">
        <Back />
        <div className="actions">
          <button
            className="btn secondary"
            disabled={publish.isPending}
            onClick={() => publish.mutate()}
          >
            {doc.status === 'draft' ? (
              <>
                <Send />
                发布
              </>
            ) : (
              <>
                <ArchiveRestore />
                转为草稿
              </>
            )}
          </button>
          <DeleteButton
            path={url}
            name={doc.title}
            after={() => navigate(from, { replace: true })}
            full
          />
          <Link className="btn" state={{ from }} to={url + '/edit'}>
            <Pencil />
            编辑
          </Link>
        </div>
      </div>
      {publish.error && <Failure error={publish.error} />}
      <article className="panel detail">
        <div className="flex gap-3 items-center flex-wrap">
          <Badge status={doc.status} />
          <span className="folder">
            <Folder />
            {doc.category_name || '未分类'}
          </span>
          <span className="muted text-sm">更新于 {date(doc.updated_at)}</span>
        </div>
        <h1>{doc.title}</h1>
        {doc.summary && <p className="muted mb-4">{doc.summary}</p>}
        <Labels doc={doc} />
        <hr />
        <Preview content={doc.content} />
      </article>
    </>
  )
}
