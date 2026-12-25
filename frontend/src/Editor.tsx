import { useDeferredValue, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import {
  Link,
  useParams,
  useLocation,
  useNavigate,
  useBeforeUnload,
  useBlocker,
} from 'react-router-dom'
import {
  Bold,
  Code,
  Columns2,
  Eye,
  Heading,
  List,
  Link2,
  Italic,
  PenLine,
  Save,
} from 'lucide-react'
import { api, client, refresh, useDoc, useItems, type Doc } from './api'
import { Loading, Failure } from './common'
import { Back, Preview } from './Document'

const schema = z.object({
  title: z.string().trim().min(1, '请输入文档标题').max(120),
  summary: z.string().max(300),
  content: z.string().max(200000),
  status: z.enum(['draft', 'published']),
  category_id: z.string(),
  tag_ids: z.array(z.number()).max(30, '每篇文档最多关联 30 个标签'),
})
type Fields = z.infer<typeof schema>

function Form({ doc }: { doc?: Doc }) {
  const [mode, setMode] = useState<'edit' | 'split' | 'preview'>('edit')
  const categories = useItems('categories'),
    tags = useItems('tags')
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/'
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: doc?.title ?? '',
      summary: doc?.summary ?? '',
      content: doc?.content ?? '',
      status: doc?.status ?? 'draft',
      category_id: String(doc?.category_id ?? ''),
      tag_ids: doc?.tags.map((t) => t.id) ?? [],
    },
  })
  const selected = useWatch({ control, name: 'tag_ids' })
  const category = useWatch({ control, name: 'category_id' })
  const content = useWatch({ control, name: 'content' })
  const delayed = useDeferredValue(content)
  const area = useRef<HTMLTextAreaElement | null>(null)
  const field = register('content')
  const saved = useRef(false)
  useBeforeUnload((e) => {
    if (isDirty) {
      e.preventDefault()
      e.returnValue = true
    }
  })
  const save = useMutation({
    mutationFn: (v: Fields) =>
      api<Doc>(doc ? '/documents/' + doc.id : '/documents', doc ? 'PUT' : 'POST', {
        ...v,
        tag_ids: v.tag_ids.filter((id) => tags.data?.some((tag) => tag.id === id)),
        category_id: categories.data?.some((item) => String(item.id) === v.category_id)
          ? Number(v.category_id)
          : null,
      }),
    onSuccess: (data) => {
      saved.current = true
      client.setQueryData(['documents', String(data.id)], data)
      navigate('/documents/' + data.id, { replace: true, state: { from } })
      void refresh()
    },
  })
  useBlocker(
    () =>
      !saved.current &&
      (save.isPending || (isDirty && !window.confirm('文档还没保存，确定离开并放弃修改吗？'))),
  )
  function wrap(prefix: string, suffix: string, sample: string) {
    const el = area.current
    if (!el) return
    const start = el.selectionStart,
      end = el.selectionEnd
    const text = content.slice(start, end) || sample
    setValue('content', content.slice(0, start) + prefix + text + suffix + content.slice(end), {
      shouldDirty: true,
    })
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + prefix.length, start + prefix.length + text.length)
    })
  }
  return (
    <form inert={save.isPending} onSubmit={handleSubmit((v) => save.mutate(v))}>
      <Back />
      <div className="page-head mt-4">
        <h1>{doc ? '编辑文档' : '新建文档'}</h1>
        <div className="actions">
          <select className="control" aria-label="发布状态" {...register('status')}>
            <option value="draft">草稿</option>
            <option value="published">已发布</option>
          </select>
          <button className="btn" disabled={save.isPending || !categories.data || !tags.data}>
            <Save />
            {save.isPending ? '正在保存' : '保存文档'}
          </button>
        </div>
      </div>
      {save.error && <Failure error={save.error} />}
      {Object.entries(errors).map(([k, e]) => (
        <p role="alert" key={k} className="error">
          {e.message}
        </p>
      ))}
      <section className="panel editor">
        <div className="fields">
          <div className="grow">
            <label htmlFor="title">标题</label>
            <input
              className="control"
              id="title"
              placeholder="输入文档标题"
              maxLength={120}
              {...register('title')}
            />
          </div>
          <div>
            <label htmlFor="category">分类</label>
            <select id="category" className="control" value={category} {...register('category_id')}>
              <option value="">未分类</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="summary">摘要</label>
          <input
            id="summary"
            className="control"
            placeholder="简要描述文档内容（选填）"
            maxLength={300}
            {...register('summary')}
          />
        </div>
        {[tags, categories].map(
          (q, i) => q.error && <Failure key={i} error={q.error} retry={q.refetch} />,
        )}
        <div className="flex gap-2 items-center flex-wrap">
          <span className="label mb-0!">标签</span>
          {tags.data?.map((t) => {
            const active = selected.includes(t.id)
            return (
              <button
                key={t.id}
                className="tag"
                aria-pressed={active}
                type="button"
                onClick={() =>
                  setValue(
                    'tag_ids',
                    active ? selected.filter((n) => n !== t.id) : [...selected, t.id],
                    { shouldDirty: true },
                  )
                }
              >
                # {t.name}
              </button>
            )
          })}
          <Link className="text-link text-sm ml-auto" to="/manage" target="_blank" rel="noopener">
            管理分类与标签 ↗
          </Link>
        </div>
        <div className="writing">
          <div className="toolbar">
            <div className="flex flex-wrap">
              {(
                [
                  [Heading, '标题', '## ', '', '小标题'],
                  [Bold, '粗体', '**', '**', '粗体'],
                  [Italic, '斜体', '*', '*', '斜体'],
                  [List, '列表', '- ', '', '列表项'],
                  [Code, '代码', '`', '`', '代码'],
                  [Link2, '链接', '[', '](https://)', '链接文字'],
                ] as const
              ).map(([Icon, label, start, end, sample]) => (
                <button
                  type="button"
                  key={label}
                  className="icon"
                  title={label}
                  aria-label={label}
                  disabled={mode === 'preview'}
                  onClick={() => wrap(start, end, sample)}
                >
                  <Icon />
                </button>
              ))}
            </div>
            <div className="modes">
              {(
                [
                  ['edit', '编辑', PenLine],
                  ['split', '分屏', Columns2],
                  ['preview', '预览', Eye],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={mode === key}
                  onClick={() => setMode(key)}
                >
                  <Icon />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={'panes ' + mode}>
            {mode !== 'preview' && (
              <textarea
                aria-label="Markdown 正文"
                placeholder="在这里输入 Markdown 正文…"
                spellCheck="false"
                maxLength={200000}
                {...field}
                ref={(el) => {
                  field.ref(el)
                  area.current = el
                }}
              />
            )}
            {mode !== 'edit' && <Preview content={delayed} />}
          </div>
        </div>
        <span className="muted text-sm font-mono">Markdown · {content.length} 字符</span>
      </section>
    </form>
  )
}
export default function Editor() {
  const { id } = useParams()
  const { data, error, isPending, refetch } = useDoc(id)
  if (id && isPending) return <Loading />
  if (error)
    return (
      <>
        <Back />
        <Failure error={error} retry={refetch} />
      </>
    )
  return <Form doc={data} key={id ?? 'new'} />
}
