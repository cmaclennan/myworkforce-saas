import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuthV2 } from '../app/AuthProvider'
import { supabase } from '../lib/supabaseClient'
import { 
  Home, 
  User, 
  Clock, 
  BookOpen, 
  Menu, 
  X, 
  FileText, 
  GraduationCap,
  Users,
  Settings,
  FileCheck,
  BarChart3,
  Shield,
  Calendar as CalendarIcon
} from 'lucide-react'

export default function MobileNav() {
  const { user } = useAuthV2()
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  
  const isActive = (path: string) => location.pathname === path
  const logout = async () => { 
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  // Simplified PWA navigation - focus on Time Clock and References
  const pwaNavItems = [
    { to: '/time-clock', icon: Clock, label: 'Time Clock' },
    { to: '/references', icon: BookOpen, label: 'References' },
  ]

  // Full navigation for desktop/non-PWA
  const fullNavItems = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/my-profile', icon: User, label: 'My Profile' },
    { to: '/time-clock', icon: Clock, label: 'Time Clock' },
    { to: '/time-off', icon: CalendarIcon, label: 'Time Off' },
    { to: '/references', icon: BookOpen, label: 'References' },
    { to: '/my-documents', icon: FileText, label: 'My Documents' },
    { to: '/my-training', icon: GraduationCap, label: 'My Training' },
  ]

  // Use simplified navigation for PWA mode
  const isPWA = window.matchMedia('(display-mode: standalone)').matches
  const navItems = isPWA ? pwaNavItems : fullNavItems

  // Hide admin items in PWA mode for simplified experience
  const adminItems = (user?.role === 'admin' && !isPWA) ? [
    { to: '/admin/staff-management', icon: Users, label: 'Staff Management' },
    { to: '/admin/staff-onboarding', icon: Settings, label: 'Staff Onboarding' },
    { to: '/admin/compliance-forms', icon: FileCheck, label: 'Compliance Forms' },
    { to: '/admin/all-documents', icon: FileText, label: 'All Documents' },
    { to: '/admin/payroll-reports', icon: BarChart3, label: 'Payroll Reports' },
    { to: '/admin/time-off-management', icon: CalendarIcon, label: 'Time Off Management' },
    { to: '/admin/manage-references', icon: Shield, label: 'Manage References' },
  ] : []

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 p-2 bg-[#0094da] text-white rounded-lg md:hidden"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setIsOpen(false)} />
      )}

      {/* Mobile Menu */}
      <div className={`fixed top-0 left-0 h-full w-64 bg-[#0a0a0a] border-r border-gray-800 z-50 transform transition-transform duration-300 md:hidden ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="H2O Warehouse" className="h-8 w-auto" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
            <div>
              <span className="text-white font-semibold">H2O Staff</span>
              {isPWA && (
                <div className="text-xs text-[#0094da]">PWA Mode</div>
              )}
            </div>
          </div>
        </div>

        <nav className="p-4 flex-1 overflow-auto">
          <div className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive(item.to)
                    ? 'bg-[#0094da] text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </div>

          {adminItems.length > 0 && (
            <>
              <div className="border-t border-gray-800 my-4" />
              <div className="space-y-2">
                <div className="px-3 py-2 text-xs font-medium text-[#a6ce39] uppercase tracking-wider">
                  Admin Tools
                </div>
                {adminItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive(item.to)
                        ? 'bg-[#0094da] text-white'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </>
          )}
        </nav>

        {/* User Info and Logout */}
        {user && (
          <div className="border-t border-gray-800 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-[#0094da] rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">
                  {user.full_name || 'User'}
                </div>
                <div className="text-gray-400 text-xs truncate">
                  {user.email}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm transition-colors"
            >
              <X className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  )
}
