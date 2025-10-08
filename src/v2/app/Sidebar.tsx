import { Link, useLocation } from 'react-router-dom'
import { useAuthV2 } from './AuthProvider'
import { supabase } from '../lib/supabaseClient'

export default function Sidebar() {
  const { user } = useAuthV2()
  const location = useLocation()
  const isActive = (path: string) => location.pathname === path
  const logout = async () => { await supabase.auth.signOut(); window.location.href='/' }

  return (
    <aside className="w-64 shrink-0 border-r border-gray-800 bg-[#0a0a0a] h-screen sticky top-0 hidden md:flex md:flex-col">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="H2O Warehouse" className="h-10 w-auto" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
        </div>
        <p className="text-xs text-gray-500 mt-2">Staff Management Portal</p>
      </div>

      {user && (
        <>
          <nav className="p-3 flex-1 overflow-auto scrollbar-hide">
            <p className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">My Workspace</p>
            <ul className="mb-4">
              <SidebarItem to="/dashboard" active={isActive('/dashboard')}>Dashboard</SidebarItem>
              <SidebarItem to="/my-profile" active={isActive('/my-profile')}>My Profile</SidebarItem>
              {user.role === 'staff' && (
                <SidebarItem to="/admin/staff-onboarding" active={isActive('/admin/staff-onboarding')}>My Onboarding</SidebarItem>
              )}
              <SidebarItem to="/my-documents" active={isActive('/my-documents')}>My Documents</SidebarItem>
              <SidebarItem to="/my-training" active={isActive('/my-training')}>My Training</SidebarItem>
              <SidebarItem to="/time-clock" active={isActive('/time-clock')}>Time Clock</SidebarItem>
              <SidebarItem to="/time-off" active={isActive('/time-off')}>Time Off</SidebarItem>
              <SidebarItem to="/references" active={isActive('/references')}>Reference Library</SidebarItem>
            </ul>

            {user.role === 'admin' && (
              <>
                <p className="px-3 py-2 text-xs font-medium text-[#a6ce39] uppercase tracking-wider">Admin Tools</p>
                <ul>
                  <SidebarItem to="/admin/staff-management" active={isActive('/admin/staff-management')}>Staff Management</SidebarItem>
                  <SidebarItem to="/admin/staff-onboarding" active={isActive('/admin/staff-onboarding')}>Staff Onboarding</SidebarItem>
                  <SidebarItem to="/admin/compliance-forms" active={isActive('/admin/compliance-forms')}>Compliance Forms</SidebarItem>
                  <SidebarItem to="/admin/all-documents" active={isActive('/admin/all-documents')}>All Documents</SidebarItem>
                  <SidebarItem to="/admin/payroll-reports" active={isActive('/admin/payroll-reports')}>Payroll Reports</SidebarItem>
                  <SidebarItem to="/admin/time-off-management" active={isActive('/admin/time-off-management')}>Time Off Management</SidebarItem>
                  <SidebarItem to="/admin/manage-references" active={isActive('/admin/manage-references')}>Manage References</SidebarItem>
                </ul>
              </>
            )}
          </nav>

          <div className="border-t border-gray-800 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-[#0094da] rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">{user.full_name?.charAt(0)?.toUpperCase() || 'U'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white text-sm truncate">{user.full_name || user.email}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all duration-200">Sign Out</button>
          </div>
        </>
      )}
    </aside>
  )
}

function SidebarItem({ to, active, children }: { to: string; active: boolean; children: React.ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className={
          'block rounded-lg mb-1 px-3 py-2.5 text-sm transition-colors ' +
          (active ? 'bg-[#0094da]/20 text-[#0094da]' : 'text-gray-400 hover:bg-[#0094da]/10 hover:text-[#0094da]')
        }
      >
        {children}
      </Link>
    </li>
  )
}


