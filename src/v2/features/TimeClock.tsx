import { useAuthV2 } from '../app/AuthProvider'
import { useQuery } from '@tanstack/react-query'
import { listMyTimeEntries } from '../entities/time'

export default function TimeClock() {
  const { user } = useAuthV2()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['time_entries', user?.id],
    queryFn: () => listMyTimeEntries(user!.id),
  })

  if (!user) return <div className="p-6 text-white">Sign in required</div>
  if (isLoading) return <div className="p-6 text-white">Loading...</div>
  if (error) return <div className="p-6 text-red-400">Failed to load time entries</div>

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-4">Time Clock</h1>
      <div className="space-y-3">
        {data?.map(t => (
          <div key={t.id} className="border border-gray-800 p-3 rounded-md">
            <div className="font-semibold">Clock in: {new Date(t.clock_in).toLocaleString()}</div>
            {t.clock_out && <div className="text-gray-400 text-sm">Clock out: {new Date(t.clock_out).toLocaleString()}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
