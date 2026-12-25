import { QueryClient, useQuery } from '@tanstack/react-query'
export type User = { id: number; username: string; email: string }
export type Item = { id: number; name: string }
export type Status = 'draft' | 'published'
export type Card = {
  id: number
  title: string
  summary: string
  status: Status
  updated_at: string
  category_id: number | null
  category_name: string | null
  tags: Item[]
}
export type Doc = Card & { content: string }
export type Page = {
  items: Card[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
export const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 15000 } },
})
export function setUser(user: User | null) {
  client.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' })
  client.setQueryData(['me'], user)
}
export async function api<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const res = await fetch('/api' + path, {
    method,
    credentials: 'same-origin',
    ...(data === undefined
      ? {}
      : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  }).catch(() => {
    throw new Error('无法连接服务器，请检查网络')
  })
  const body = await res.json().catch(() => null)
  if (!res.ok || !body || !('data' in body)) {
    if (res.status === 401 && body?.error?.code === 'UNAUTHORIZED') {
      if (path === '/auth/me') return null as T
      setUser(null)
    }
    throw new Error(body?.error?.message ?? '服务暂时不可用，请稍后重试')
  }
  return body.data
}
export const useMe = () =>
  useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const user = await api<User | null>('/auth/me')
      if (client.getQueryData<User | null>(['me'])?.id !== user?.id) {
        client.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' })
      }
      return user
    },
    staleTime: 0,
    refetchOnMount: false,
  })
export function useItems(kind: 'categories' | 'tags') {
  return useQuery({
    queryKey: [kind],
    queryFn: () => api<Item[]>('/' + kind),
    refetchOnWindowFocus: 'always',
  })
}
export function useDoc(id: string | undefined) {
  return useQuery({
    queryKey: ['documents', id],
    queryFn: () => api<Doc>('/documents/' + id),
    enabled: !!id,
  })
}
export function refresh() {
  return client.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'me' })
}
