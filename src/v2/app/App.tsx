import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppQueryProvider } from './QueryProvider'
import { AuthProvider } from './AuthProvider'
import Dashboard from '../features/Dashboard'
import References from '../features/References'
import MyProfile from '../features/MyProfile'
import MyDocuments from '../features/MyDocuments'
import MyTraining from '../features/MyTraining'
import TimeClock from '../features/TimeClock'
import Login from '../features/Login'
import NotFound from '../features/NotFound'
import { initSentry } from '../lib/sentry'
import Header from './Header'

initSentry()

const router = createBrowserRouter([
  { path: '/', element: <Dashboard /> },
  { path: '/references', element: <References /> },
  { path: '/my-profile', element: <MyProfile /> },
  { path: '/my-documents', element: <MyDocuments /> },
  { path: '/my-training', element: <MyTraining /> },
  { path: '/time-clock', element: <TimeClock /> },
  { path: '/login', element: <Login /> },
  { path: '*', element: <NotFound /> },
])

export default function AppV2() {
  return (
    <AppQueryProvider>
      <AuthProvider>
        <div className="min-h-screen bg-black">
          <Header />
          <RouterProvider router={router} />
        </div>
      </AuthProvider>
    </AppQueryProvider>
  )
}
