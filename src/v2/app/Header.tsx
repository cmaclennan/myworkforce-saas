import { Link } from 'react-router-dom'
import { useAuthV2 } from './AuthProvider'
import { supabase } from '../lib/supabaseClient'

export default function Header() {
  const { user } = useAuthV2()
  const logout = async () => { await supabase.auth.signOut(); window.location.href='/' }
  return (
    <header className="bg-black border-b border-gray-800 px-4 py-3 flex items-center gap-4 justify-between">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="H2O Warehouse" className="h-8 w-auto" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
        {user && (
          <nav className="hidden md:flex items-center gap-4 text-sm">
            <Link className="text-gray-300 hover:text-white" to="/dashboard">Dashboard</Link>
            <Link className="text-gray-300 hover:text-white" to="/my-profile">My Profile</Link>
            <Link className="text-gray-300 hover:text-white" to="/my-documents">My Documents</Link>
            <Link className="text-gray-300 hover:text-white" to="/my-training">My Training</Link>
            <Link className="text-gray-300 hover:text-white" to="/time-clock">Time Clock</Link>
            <Link className="text-gray-300 hover:text-white" to="/references">References</Link>
            {user.role === 'admin' && (
              <>
                <span className="text-gray-600">|</span>
                <Link className="text-gray-300 hover:text-white" to="/admin/staff-management">Staff Mgmt</Link>
                <Link className="text-gray-300 hover:text-white" to="/admin/manage-references">Manage References</Link>
                <Link className="text-gray-300 hover:text-white" to="/admin/all-documents">All Documents</Link>
                <Link className="text-gray-300 hover:text-white" to="/admin/payroll-reports">Payroll Reports</Link>
                <Link className="text-gray-300 hover:text-white" to="/admin/staff-onboarding">Staff Onboarding</Link>
                <Link className="text-gray-300 hover:text-white" to="/admin/compliance-forms">Compliance Forms</Link>
              </>
            )}
          </nav>
        )}
      </div>
      <div className="text-sm text-gray-300">
        {user ? (
          <button onClick={logout} className="text-red-400 hover:text-red-300">Sign out</button>
        ) : (
          <Link className="text-sky-400" to="/login">Sign in</Link>
        )}
      </div>
    </header>
  )
}


