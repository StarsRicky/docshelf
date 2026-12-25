import { LoaderCircle, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
export function Loading() {
  return (
    <div className="notice" role="status">
      <LoaderCircle className="animate-spin" />
      加载中…
    </div>
  )
}
export function Failure({ error, retry }: { error: Error; retry?: () => void }) {
  return (
    <div role="alert" className="failure">
      <TriangleAlert size={18} />
      {error.message}
      {retry && (
        <button className="text-link" onClick={retry}>
          重试
        </button>
      )}
    </div>
  )
}
export function Background() {
  return (
    <div className="sky" aria-hidden="true">
      {[1, 2, 3, 4].map((n) => (
        <img key={n} className={'cloud cloud' + n} src="/cloud.png" alt="" />
      ))}
      {['010111', '110011', '100111', '111010'].map((s, i) => (
        <div key={i} className={'piece piece' + i}>
          {Array.from(s, (p, j) => (
            <i key={j} style={{ visibility: p === '1' ? 'visible' : 'hidden' }} />
          ))}
        </div>
      ))}
    </div>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty panel">
      <img width="160" src="/cottage.png" alt="" />
      {children}
    </div>
  )
}
export function NotFound() {
  return (
    <div className="notice">
      <Empty>
        <h1>404</h1>没有找到这个页面
        <Link to="/" className="btn">
          返回首页
        </Link>
      </Empty>
    </div>
  )
}
