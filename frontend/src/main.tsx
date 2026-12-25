import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import '@fontsource/bangers/latin-400.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import './style.css'
import { client, useMe } from './api'
import { Background, Loading, Failure, NotFound } from './common'
import { lazy, Suspense } from 'react'
import { Shell } from './Shell'
import { Library } from './Library'
import './workspace.css'
const Auth = lazy(() => import('./Auth'))
const Manage = lazy(() => import('./Manage'))
const Editor = lazy(() => import('./Editor'))
const Document = lazy(() => import('./Document'))

function App() {
  const { data: user, isPending, error, refetch } = useMe()
  const location = useLocation()
  if (isPending) return <Loading />
  if (error)
    return (
      <div className="notice">
        <Failure error={error} retry={refetch} />
      </div>
    )
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={<Auth key="login" loggedIn={!!user} />} />
        <Route path="/register" element={<Auth key="register" signup loggedIn={!!user} />} />
        <Route
          element={
            user ? (
              <Shell key={user.id} user={user} />
            ) : (
              <Navigate replace to="/login" state={{ from: location.pathname + location.search }} />
            )
          }
        >
          <Route index element={<Library />} />
          <Route path="manage" element={<Manage />} />
          <Route path="documents/new" element={<Editor />} />
          <Route path="documents/:id" element={<Document />} />
          <Route path="documents/:id/edit" element={<Editor />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
const router = createBrowserRouter([{ path: '*', element: <App /> }])
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <Background />
    <RouterProvider router={router} />
  </QueryClientProvider>,
)
