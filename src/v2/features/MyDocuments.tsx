import { useAuthV2 } from '../app/AuthProvider'
import { useQuery } from '@tanstack/react-query'
import { listMyDocuments } from '../entities/documents'

export default function MyDocuments() {
  const { user } = useAuthV2()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['documents', user?.id],
    queryFn: () => listMyDocuments(user!.id),
  })

  if (!user) return <div className="p-6 text-white">Sign in required</div>
  if (isLoading) return <div className="p-6 text-white">Loading...</div>
  if (error) return <div className="p-6 text-red-400">Failed to load documents</div>

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-4">My Documents</h1>
      <div className="space-y-3">
        {data?.map(d => (
          <div key={d.id} className="border border-gray-800 p-3 rounded-md">
            <div className="font-semibold">{d.document_name}</div>
            <a className="text-sky-400 text-sm" href={d.file_url} target="_blank" rel="noreferrer">Open</a>
          </div>
        ))}
      </div>
    </div>
  )
}
