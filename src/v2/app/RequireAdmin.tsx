import { Outlet } from 'react-router-dom'
import { useAuthV2 } from './AuthProvider'

export default function RequireAdmin() {
  const { user, loading } = useAuthV2()
  if (loading) return <div className="p-6 text-white">Loading...</div>
  if (!user || user.role !== 'admin') return <div className="p-6 text-red-400">403 – Admins only</div>
  return <Outlet />
}
