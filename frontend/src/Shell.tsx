import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LibraryBig, LogOut, Shapes } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { api, setUser, type User } from './api'
import { Failure } from './common'
export function Shell({ user }: { user: User }) {
  const navigate = useNavigate()
  const logout = useMutation({
    mutationFn: () => api('/auth/logout', 'POST'),
    onSuccess: () => {
      setUser(null)
      navigate('/login', { replace: true })
    },
  })
  return (
    <>
      <header className="top">
        <div className="wrap bar">
          <Link className="logo" to="/">
            <img width="40" src="/book.png" alt="" />
            书简小窝
          </Link>
          <nav>
            <NavLink to="/" end>
              <LibraryBig />
              文档库
            </NavLink>
            <NavLink to="/manage">
              <Shapes />
              分类与标签
            </NavLink>
          </nav>
          <div className="profile">
            <span title={user.email}>{user.username}</span>
            <button
              className="icon"
              title="退出登录"
              aria-label="退出登录"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap workspace">
        {logout.error && <Failure error={logout.error} />}
        <Outlet />
      </main>
    </>
  )
}
