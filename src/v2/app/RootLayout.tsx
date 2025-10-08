import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import { useAuthV2 } from './AuthProvider'
import MobileNav from '../components/MobileNav'
import { useMobile } from '../hooks/useMobile'

export default function RootLayout() {
  const { user } = useAuthV2()
  const location = useLocation()
  const isMobile = useMobile()
  const isPublic = location.pathname === '/' || location.pathname === '/login'
  const showSidebar = !!user && !isPublic && !isMobile

  return (
    <div className="min-h-screen bg-black flex">
      {showSidebar && <Sidebar />}
      <div className="flex-1 flex flex-col">
        {!showSidebar && (
          <div className="md:hidden">
            <Header />
          </div>
        )}
        {/* Show mobile navigation on all pages when in mobile mode */}
        {isMobile && user && !isPublic && <MobileNav />}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}


