import { useState } from 'react'
import { Check, Folder, Tags, Pencil, Plus, X } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { api, refresh, useItems, type Item } from './api'
import { Loading, Failure } from './common'
import { DeleteButton } from './Confirm'

function Collection({ kind }: { kind: 'categories' | 'tags' }) {
  const category = kind === 'categories',
    label = category ? '分类' : '标签',
    path = '/' + kind
  const { data, error, isPending, refetch } = useItems(kind)
  const [edit, setEdit] = useState<Item | null>(null)
  const [value, setValue] = useState('')
  const save = useMutation({
    mutationFn: () =>
      api(edit ? path + '/' + edit.id : path, edit ? 'PUT' : 'POST', { name: value.trim() }),
    onSuccess: () => {
      setValue('')
      setEdit(null)
      void refresh()
    },
  })
  function change(item: Item | null) {
    save.reset()
    setValue(item?.name ?? '')
    setEdit(item)
    document.getElementById(kind)?.focus()
  }
  return (
    <section className="panel collection">
      <h2 className="flex gap-2 items-center">
        {category ? <Folder /> : <Tags />}
        {label}
        <span className="count">{data?.length ?? 0}</span>
      </h2>
      <form
        className="flex gap-3 mt-5 mb-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (value.trim() && !save.isPending) save.mutate()
        }}
      >
        <input
          id={kind}
          className="control"
          aria-label={label + '名称'}
          maxLength={32}
          placeholder={(edit ? '修改' : '新建') + label + '名称'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button className="btn" disabled={!value.trim() || save.isPending}>
          {edit ? <Check /> : <Plus />}
          {edit ? '保存' : '添加'}
        </button>
        {edit && (
          <button
            type="button"
            disabled={save.isPending}
            className="icon"
            aria-label="取消修改"
            onClick={() => change(null)}
          >
            <X />
          </button>
        )}
      </form>
      {save.error && <Failure error={save.error} />}
      {isPending ? (
        <Loading />
      ) : error ? (
        <Failure error={error} retry={refetch} />
      ) : data.length === 0 ? (
        <p className="muted py-8 text-center">暂无{label}</p>
      ) : (
        <ul>
          {data.map((item) => (
            <li key={item.id}>
              <span>{item.name}</span>
              <button
                disabled={save.isPending}
                onClick={() => change(item)}
                className="icon"
                aria-label={'修改' + item.name}
                title="修改"
              >
                <Pencil />
              </button>
              <DeleteButton
                path={path + '/' + item.id}
                name={item.name}
                after={() => {
                  if (edit?.id === item.id) change(null)
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
export default function Manage() {
  return (
    <>
      <div className="page-head">
        <h1>分类与标签</h1>
      </div>
      <div className="grid md:grid-cols-2 gap-6 items-start">
        <Collection kind="categories" />
        <Collection kind="tags" />
      </div>
    </>
  )
}
