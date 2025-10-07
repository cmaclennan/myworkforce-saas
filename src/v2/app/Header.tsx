import { Link } from 'react-router-dom'
import { useAuthV2 } from './AuthProvider'

export default function Header() {
  const { user } = useAuthV2()
  return (
    <header className="bg-black border-b border-gray-800 px-4 py-3 flex items-center gap-4 justify-between">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="H2O Warehouse" className="h-8 w-auto" />
        <nav className="hidden md:flex items-center gap-4 text-sm">
          <Link className="text-gray-300 hover:text-white" to="/">Dashboard</Link>
          <Link className="text-gray-300 hover:text-white" to="/my-profile">My Profile</Link>
          <Link className="text-gray-300 hover:text-white" to="/my-documents">My Documents</Link>
          <Link className="text-gray-300 hover:text-white" to="/my-training">My Training</Link>
          <Link className="text-gray-300 hover:text-white" to="/time-clock">Time Clock</Link>
          <Link className="text-gray-300 hover:text-white" to="/references">References</Link>
        </nav>
      </div>
      <div className="text-sm text-gray-300">
        {user ? (
          <span>{user.full_name ?? user.email}</span>
        ) : (
          <Link className="text-sky-400" to="/login">Sign in</Link>
        )}
      </div>
    </header>
  )
}


