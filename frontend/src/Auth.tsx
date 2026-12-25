import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { api, setUser, type User } from './api'
import { Failure } from './common'

const schema = z.object({
  account: z.string().trim().min(1, '请输入用户名或邮箱').max(254),
  email: z.email('请输入有效邮箱').max(254).optional(),
  password: z
    .string()
    .min(1, '请输入密码')
    .refine((v) => new TextEncoder().encode(v).length <= 72, '密码不能超过 72 字节'),
})
const registration = schema.extend({
  account: z
    .string()
    .trim()
    .regex(/^[\p{L}\p{N}_-]{2,24}$/u, '请用 2–24 个汉字、字母、数字、下划线或短横线'),
  email: z.email('请输入有效邮箱').max(254),
  password: schema.shape.password.refine((v) => v.length >= 8, '密码至少 8 位'),
})
export default function Auth({ signup = false, loggedIn }: { signup?: boolean; loggedIn: boolean }) {
  const [visible, show] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(signup ? registration : schema) })
  const navigate = useNavigate()
  const location = useLocation()
  const destination = location.state?.from || '/'
  const submit = useMutation({
    mutationFn: ({ account, email, password }: z.infer<typeof schema>) =>
      signup
        ? api<User>('/auth/register', 'POST', { username: account, email, password })
        : api<User>('/auth/login', 'POST', { account, password }),
    onSuccess: (user) => {
      setUser(user)
      navigate(destination, { replace: true })
    },
  })
  if (loggedIn) return <Navigate to="/" replace />
  return (
    <main className="auth">
      <section className="hero" aria-label="书简小窝">
        <div className="wordmark">书简小窝</div>
        <div className="english">Docshelf</div>
        <img className="cottage" src="/cottage.png" alt="书本上的像素小屋" />
      </section>
      <section className="panel auth-panel">
        <h1>
          {signup ? '创建账号' : '欢迎回来'}
          <span className="shine" aria-hidden="true">
            <i />
            <i />
          </span>
        </h1>
        <p className="sub">
          {signup ? '注册书简小窝，开启你的写作空间' : '登录书简小窝，继续你的创作'}
        </p>
        <form noValidate onSubmit={handleSubmit((v) => submit.mutate(v))}>
          <div>
            <label htmlFor="account">{signup ? '用户名' : '用户名或邮箱'}</label>
            <div className="field">
              <UserRound />
              <input
                id="account"
                autoComplete="username"
                placeholder={signup ? '设置用户名' : '请输入用户名或邮箱'}
                {...register('account')}
              />
            </div>
            {errors.account && (
              <p className="error" role="alert">
                {errors.account.message}
              </p>
            )}
          </div>
          {signup && (
            <div>
              <label htmlFor="email">邮箱</label>
              <div className="field">
                <Mail />
                <input
                  type="email"
                  id="email"
                  autoComplete="email"
                  placeholder="请输入邮箱"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>
          )}
          <div>
            <label htmlFor="password">密码</label>
            <div className="field">
              <LockKeyhole />
              <input
                id="password"
                type={visible ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder={signup ? '至少 8 位密码' : '请输入密码'}
                {...register('password')}
              />
              <button
                className="icon"
                type="button"
                aria-label={visible ? '隐藏密码' : '显示密码'}
                onClick={() => show(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {errors.password && (
              <p className="error" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>
          {submit.error && <Failure error={submit.error} />}
          <button className="btn submit" disabled={submit.isPending}>
            {submit.isPending ? '请稍候…' : signup ? '立即注册' : '登录'}
            <ArrowRight />
          </button>
        </form>
        <p className="switch">
          {signup ? '已有账号？' : '还没有账号？'}{' '}
          <Link className="text-link" state={location.state} to={signup ? '/login' : '/register'}>
            {signup ? '返回登录' : '立即注册'}
          </Link>
        </p>
      </section>
    </main>
  )
}
