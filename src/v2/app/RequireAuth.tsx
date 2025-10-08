import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthV2 } from './AuthProvider'

export default function RequireAuth() {
  const { user, loading } = useAuthV2()
  const location = useLocation()
  if (loading) return <div className="p-6 text-white">Loading...</div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}
