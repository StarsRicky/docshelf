import { useRef } from 'react'
import { Trash2 } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { api, refresh } from './api'
import { Failure } from './common'

export function DeleteButton({
  path,
  name,
  after,
  full = false,
}: {
  path: string
  name: string
  after?: () => void
  full?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const deletion = useMutation({
    mutationFn: () => api(path, 'DELETE'),
    onSuccess: () => {
      dialog.current?.close()
      after?.()
      void refresh()
    },
  })
  return (
    <>
      <button
        className={full ? 'btn secondary remove' : 'icon remove'}
        aria-label={'删除' + name}
        title="删除"
        type="button"
        onClick={() => {
          deletion.reset()
          dialog.current?.showModal()
        }}
      >
        <Trash2 />
        {full && '删除'}
      </button>
      <dialog
        ref={dialog}
        className="panel confirm"
        aria-label="确认删除"
        onCancel={(e) => {
          if (deletion.isPending) e.preventDefault()
        }}
      >
        <h2>确认删除？</h2>
        <p>
          将删除「{name}」。
          {path.startsWith('/documents') ? '删除后无法恢复。' : '相关文档会保留。'}
        </p>
        {deletion.error && <Failure error={deletion.error} />}
        <div className="flex justify-end gap-3 mt-5">
          <button
            type="button"
            className="btn secondary"
            disabled={deletion.isPending}
            onClick={() => dialog.current?.close()}
          >
            取消
          </button>
          <button
            type="button"
            className="btn danger"
            disabled={deletion.isPending}
            onClick={() => deletion.mutate()}
          >
            确认删除
          </button>
        </div>
      </dialog>
    </>
  )
}
