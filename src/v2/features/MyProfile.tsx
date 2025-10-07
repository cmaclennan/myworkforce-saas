import { useAuthV2 } from '../app/AuthProvider'
import { useQuery } from '@tanstack/react-query'
import { getMyProfile } from '../entities/profiles'

export default function MyProfile() {
  const { user } = useAuthV2()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['profile', user?.id],
    queryFn: () => getMyProfile(user!.id),
  })

  if (!user) return <div className="p-6 text-white">Sign in required</div>
  if (isLoading) return <div className="p-6 text-white">Loading...</div>
  if (error) return <div className="p-6 text-red-400">Failed to load profile</div>

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-2">My Profile</h1>
      <div className="text-gray-400">{user.full_name ?? user.email}</div>
      {data && (
        <div className="mt-4 space-y-1 text-sm text-gray-300">
          {data.employee_number && <div>Employee #: {data.employee_number}</div>}
          {data.position && <div>Position: {data.position}</div>}
          {data.department && <div>Department: {data.department}</div>}
          <div>Status: {data.status}</div>
        </div>
      )}
    </div>
  )
}
