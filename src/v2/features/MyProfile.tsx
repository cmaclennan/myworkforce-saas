import { useAuthV2 } from '../app/AuthProvider'
import { useQuery } from '@tanstack/react-query'
import { getMyProfile } from '../entities/profiles'
import { UserCircle, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'

export default function MyProfile() {
  const { user } = useAuthV2()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['profile', user?.id],
    queryFn: () => getMyProfile(user!.id),
  })

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>
  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>
  if (error) return <div className="p-6 text-red-400">Failed to load profile</div>

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-400">Manage your personal information</p>
        </div>

        {/* Profile Header */}
        <div className="bg-[#0a0a0a] border border-[#0094da]/30 rounded mb-6">
          <div className="p-8">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-[#0094da] rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-3xl">
                  {user?.full_name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">{user?.full_name}</h2>
                <p className="text-gray-400 mb-2">{data?.position || 'Staff Member'}</p>
                <div className="flex gap-2">
                  {data?.department && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-[#0094da]/20 text-[#0094da] border-[#0094da]/30">
                      {data.department}
                    </span>
                  )}
                  <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-[#a6ce39]/20 text-[#a6ce39] border-[#a6ce39]/30">
                    {data?.status || 'Active'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="bg-[#0a0a0a] border border-gray-800 rounded mb-6">
          <div className="border-b border-gray-800 p-6">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <UserCircle className="w-5 h-5" />
              Basic Information
            </h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Employee Number" value={data?.employee_number || 'Not assigned'} disabled />
              <Field label="Email" value={user?.email || ''} disabled />
              <Field label="Phone Number" value={data?.phone || ''} />
              <Field label="Start Date" value={data?.start_date ? format(new Date(data.start_date), 'MMM d, yyyy') : 'Not set'} disabled />
            </div>
            <Field label="Address" value={data?.address || ''} />
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="bg-[#0a0a0a] border border-gray-800 rounded mb-6">
          <div className="border-b border-gray-800 p-6">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Emergency Contact
            </h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Contact Name" value={data?.emergency_contact_name || ''} />
              <Field label="Contact Phone" value={data?.emergency_contact_phone || ''} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, disabled = false }: { label: string; value: string; disabled?: boolean }) {
  return (
    <div>
      <div className="text-gray-400 text-sm mb-1">{label}</div>
      <input
        value={value}
        disabled={disabled}
        readOnly={disabled}
        className={`w-full px-3 py-2 rounded text-sm ${
          disabled 
            ? 'bg-black/50 border border-gray-700 text-gray-500' 
            : 'bg-black/50 border border-gray-700 text-white'
        }`}
      />
    </div>
  )
}
