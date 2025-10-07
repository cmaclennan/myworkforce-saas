import { useAuthV2 } from '../app/AuthProvider'
import { useQuery } from '@tanstack/react-query'
import { listMyTraining } from '../entities/training'

export default function MyTraining() {
  const { user } = useAuthV2()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['training', user?.id],
    queryFn: () => listMyTraining(user!.id),
  })

  if (!user) return <div className="p-6 text-white">Sign in required</div>
  if (isLoading) return <div className="p-6 text-white">Loading...</div>
  if (error) return <div className="p-6 text-red-400">Failed to load training records</div>

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-4">My Training</h1>
      <div className="space-y-3">
        {data?.map(r => (
          <div key={r.id} className="border border-gray-800 p-3 rounded-md">
            <div className="font-semibold">{r.training_name}</div>
            {r.provider && <div className="text-gray-400 text-sm">{r.provider}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
