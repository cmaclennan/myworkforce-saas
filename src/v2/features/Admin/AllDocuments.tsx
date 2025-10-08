import { useQuery } from '@tanstack/react-query'
import { listAllDocuments } from '../../entities/documents'
import { useAuthV2 } from '../../app/AuthProvider'
import { FileText, Search, ExternalLink, AlertCircle } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { useState } from 'react'
import { getFileUrl, parseStorageUrl } from '../../lib/storageUtils'

const typeColors: Record<string, string> = {
  'Contract': 'bg-blue-500/20 text-blue-400 border-blue-500/50',
  'ID': 'bg-purple-500/20 text-purple-400 border-purple-500/50',
  'Tax Form': 'bg-green-500/20 text-green-400 border-green-500/50',
  'License': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  'Certificate': 'bg-pink-500/20 text-pink-400 border-pink-500/50',
  'Medical': 'bg-red-500/20 text-red-400 border-red-500/50',
  'Insurance': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50',
  'Other': 'bg-gray-500/20 text-gray-400 border-gray-500/50',
}

function getExpiryStatus(expiryDate: string | null) {
  if (!expiryDate) return null
  const daysLeft = differenceInDays(new Date(expiryDate), new Date())
  if (daysLeft < 0) return { text: 'Expired', urgent: true }
  if (daysLeft <= 30) return { text: `${daysLeft}d left`, urgent: true }
  return null
}

export default function AllDocuments() {
  const { user } = useAuthV2()
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const { data, isLoading, error } = useQuery({
    queryKey: ['all_documents'],
    queryFn: listAllDocuments,
  })

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>
  if (error) return <div className="p-6 text-red-400">Failed to load documents</div>

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-black p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#0a0a0a] border border-gray-800 rounded">
            <div className="py-16 text-center">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Admin access required</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const filteredDocs = data?.filter(doc => {
    const matchesSearch = !searchTerm || 
      doc.document_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.staff_profiles?.full_name && doc.staff_profiles.full_name.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = typeFilter === 'All' || doc.document_type === typeFilter
    return matchesSearch && matchesType
  }) || []

  const expiringDocs = filteredDocs.filter(doc => getExpiryStatus(doc.expiry_date)?.urgent)

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">All Staff Documents</h1>
          <p className="text-gray-400">View and manage documents across all staff members</p>
        </div>

        {expiringDocs.length > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/50 rounded mb-6">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-400 mt-0.5" />
                <div>
                  <h3 className="text-orange-400 font-semibold mb-1">Documents Requiring Attention</h3>
                  <p className="text-gray-300">
                    {expiringDocs.length} document{expiringDocs.length > 1 ? 's are' : ' is'} expiring soon or expired
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by document name or staff member..."
              className="w-full bg-[#0a0a0a] border border-gray-800 text-white pl-10 px-3 py-2 rounded"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-[#0a0a0a] border border-gray-800 text-white px-3 py-2 rounded md:w-48"
          >
            <option value="All">All Types</option>
            {Object.keys(typeColors).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-4">
          {filteredDocs.map((doc) => {
            const expiryStatus = getExpiryStatus(doc.expiry_date)
            return (
              <div
                key={doc.id}
                className={`bg-[#0a0a0a] border border-gray-800 hover:border-[#0094da]/50 transition-all duration-300 rounded ${
                  expiryStatus?.urgent ? 'border-orange-500/30' : ''
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <FileText className="w-5 h-5 text-[#0094da] mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold mb-1">{doc.document_name}</h3>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-gray-400 text-sm">
                            {doc.staff_profiles?.full_name || doc.user_name || 'Unknown'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${typeColors[doc.document_type]}`}>
                            {doc.document_type}
                          </span>
                          {expiryStatus && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-orange-500/20 text-orange-400 border-orange-500/50">
                              {expiryStatus.text}
                            </span>
                          )}
                          {doc.expiry_date && !expiryStatus && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-gray-600/20 text-gray-400 border-gray-600/50">
                              Expires {format(new Date(doc.expiry_date), 'MMM yyyy')}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>Uploaded {format(new Date(doc.created_at), 'MMM d, yyyy')}</span>
                        </div>
                        {doc.notes && (
                          <p className="text-sm text-gray-400 mt-2">{doc.notes}</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        console.log('Attempting to view document:', doc.document_name);
                        console.log('Original file URL:', doc.file_url);
                        
                        try {
                          // Parse the storage URL to get bucket and file path
                          const parsed = parseStorageUrl(doc.file_url);
                          if (parsed) {
                            console.log('Parsed bucket:', parsed.bucket);
                            console.log('Parsed file path:', parsed.filePath);
                            
                            // Get a signed URL for the file
                            const signedUrl = await getFileUrl(parsed.bucket, parsed.filePath);
                            console.log('Generated signed URL:', signedUrl);
                            
                            // Open the signed URL
                            window.open(signedUrl, '_blank', 'noopener,noreferrer');
                          } else {
                            console.error('Could not parse storage URL');
                            // Fallback to original URL
                            window.open(doc.file_url, '_blank', 'noopener,noreferrer');
                          }
                        } catch (error) {
                          console.error('Error generating signed URL:', error);
                          // Fallback to original URL
                          window.open(doc.file_url, '_blank', 'noopener,noreferrer');
                        }
                      }}
                      className="flex items-center gap-2 text-[#0094da] hover:text-[#0094da]/80 text-sm font-medium flex-shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {filteredDocs.length === 0 && (
            <div className="bg-[#0a0a0a] border border-gray-800 rounded">
              <div className="py-16 text-center">
                <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No documents found</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
