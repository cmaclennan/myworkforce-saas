import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import { useAuthV2 } from './AuthProvider'

export default function RootLayout() {
  const { user } = useAuthV2()
  const location = useLocation()
  const isPublic = location.pathname === '/' || location.pathname === '/login'
  const showSidebar = !!user && !isPublic

  return (
    <div className="min-h-screen bg-black flex">
      {showSidebar && <Sidebar />}
      <div className="flex-1 flex flex-col">
        {!showSidebar && (
          <div className="md:hidden">
            <Header />
          </div>
        )}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}


