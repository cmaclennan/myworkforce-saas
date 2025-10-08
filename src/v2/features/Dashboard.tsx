import { useAuthV2 } from '../app/AuthProvider'
import { Link, Navigate } from 'react-router-dom'
import { Clock, FileText, GraduationCap, TrendingUp } from 'lucide-react'
import { useMobile } from '../hooks/useMobile'

export default function Dashboard() {
  const { user } = useAuthV2()
  const isMobile = useMobile()
  
  // Redirect to Time Clock in PWA mode for focused experience
  const isPWA = window.matchMedia('(display-mode: standalone)').matches
  if (isPWA && isMobile) {
    return <Navigate to="/time-clock" replace />
  }

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.full_name?.split(' ')[0]}
          </h1>
          <p className="text-gray-400">Your H2O Warehouse dashboard</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/time-clock">
            <div className="bg-[#0a0a0a] border border-[#0094da]/50 hover:border-[#0094da] hover:bg-[#0094da]/10 transition-all duration-300 cursor-pointer rounded">
              <div className="pt-6 text-center pb-6">
                <Clock className="w-8 h-8 text-[#0094da] mx-auto mb-2" />
                <p className="text-[#0094da] font-medium">Clock In/Out</p>
              </div>
            </div>
          </Link>

          <Link to="/my-documents">
            <div className="bg-[#0a0a0a] border border-[#a6ce39]/50 hover:border-[#a6ce39] hover:bg-[#a6ce39]/10 transition-all duration-300 cursor-pointer rounded">
              <div className="pt-6 text-center pb-6">
                <FileText className="w-8 h-8 text-[#a6ce39] mx-auto mb-2" />
                <p className="text-[#a6ce39] font-medium">My Documents</p>
              </div>
            </div>
          </Link>

          <Link to="/my-training">
            <div className="bg-[#0a0a0a] border border-purple-500/50 hover:border-purple-500 hover:bg-purple-500/10 transition-all duration-300 cursor-pointer rounded">
              <div className="pt-6 text-center pb-6">
                <GraduationCap className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <p className="text-purple-400 font-medium">Training Records</p>
              </div>
            </div>
          </Link>

          <Link to="/my-profile">
            <div className="bg-[#0a0a0a] border border-pink-500/50 hover:border-pink-500 hover:bg-pink-500/10 transition-all duration-300 cursor-pointer rounded">
              <div className="pt-6 text-center pb-6">
                <TrendingUp className="w-8 h-8 text-pink-400 mx-auto mb-2" />
                <p className="text-pink-400 font-medium">My Profile</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
