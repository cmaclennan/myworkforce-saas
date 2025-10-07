import { useQuery } from '@tanstack/react-query'
import { listReferenceDocuments } from '../entities/references'

export default function References() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['reference_documents'],
    queryFn: listReferenceDocuments,
  })

  if (isLoading) return <div className="p-6 text-white">Loading...</div>
  if (error) return <div className="p-6 text-red-400">Failed to load references</div>

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-4">Reference Library</h1>
      <div className="space-y-3">
        {data?.map(d => (
          <div key={d.id} className="border border-gray-800 p-3 rounded-md">
            <div className="font-semibold">{d.title}</div>
            {d.description && <div className="text-gray-400 text-sm">{d.description}</div>}
            <a className="text-sky-400 text-sm" href={d.file_url} target="_blank" rel="noreferrer">Open</a>
          </div>
        ))}
      </div>
    </div>
  )
}
