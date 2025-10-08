import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { listReferenceDocuments } from '../entities/references'
import { useAuthV2 } from '../app/AuthProvider'
import { BookOpen, FileText, Search, ExternalLink } from 'lucide-react'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getFileUrl, parseStorageUrl } from '../lib/storageUtils'
import PWAInstaller from '../components/PWAInstaller'
import MobileReferences from '../components/MobileReferences'
import { useMobile } from '../hooks/useMobile'

const categoryColors: Record<string, string> = {
  'Company Policy': 'bg-blue-500/20 text-blue-400 border-blue-500/50',
  'Handbook': 'bg-purple-500/20 text-purple-400 border-purple-500/50',
  'Training Material': 'bg-green-500/20 text-green-400 border-green-500/50',
  'Safety Protocol': 'bg-red-500/20 text-red-400 border-red-500/50',
  'Procedure': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  'Other': 'bg-gray-500/20 text-gray-400 border-gray-500/50',
}

export default function References() {
  const { user } = useAuthV2()
  const isMobile = useMobile()
  const { data, isLoading, error } = useQuery({
    queryKey: ['reference_documents'],
    queryFn: listReferenceDocuments,
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const categories = ['All', ...Object.keys(categoryColors)]

  const filteredDocuments = useMemo(() => {
    if (!data) return []
    
    return data.filter(doc => {
      const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()))
      const matchesCategory = categoryFilter === 'All' || doc.category === categoryFilter
      
      // Filter by department if user is logged in
      if (user) {
        const userDepartment = user.department
        const isVisible = doc.visible_to_all || 
                         !doc.department_specific || 
                         doc.department_specific === userDepartment
        return matchesSearch && matchesCategory && isVisible
      } else {
        // Public access - only show documents visible to all
        return matchesSearch && matchesCategory && doc.visible_to_all
      }
    })
  }, [data, searchTerm, categoryFilter, user])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>

  if (error) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="text-red-400">Error loading reference documents</div>
  </div>

  // Use mobile-optimized component for mobile devices
  if (isMobile) {
    return <MobileReferences />
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-8 h-8 text-[#0094da]" />
            <h1 className="text-3xl font-bold text-white">Reference Library</h1>
          </div>
          <p className="text-gray-400">
            Access company policies, procedures, and training materials
          </p>
        </div>

        <PWAInstaller />

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-black/50 border-gray-700 text-white"
                />
              </div>
            </div>
            <div className="w-full md:w-64">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="bg-black/50 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((doc) => (
            <Card
              key={doc.id}
              className="bg-[#0a0a0a] border-gray-800 hover:border-[#0094da]/50 transition-all duration-300"
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <FileText className="w-5 h-5 text-[#0094da] mt-1" />
                  <div className="flex-1">
                    <div className="text-white font-semibold text-base">{doc.title}</div>
                    <p className="text-sm text-gray-500 mt-1">
                      {format(new Date(doc.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex gap-2 flex-wrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${categoryColors[doc.category]}`}>
                      {doc.category}
                    </span>
                    {doc.department_specific && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-gray-500/20 text-gray-400 border-gray-500/50">
                        {doc.department_specific}
                      </span>
                    )}
                  </div>
                  
                  {doc.description && (
                    <p className="text-sm text-gray-400 line-clamp-2">
                      {doc.description}
                    </p>
                  )}
                  
                  {doc.file_url && (
                    <div className="pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            const parsed = parseStorageUrl(doc.file_url);
                            if (parsed) {
                              const signedUrl = await getFileUrl(parsed.bucket, parsed.filePath);
                              window.open(signedUrl, '_blank', 'noopener,noreferrer');
                            } else {
                              window.open(doc.file_url, '_blank', 'noopener,noreferrer');
                            }
                          } catch (error) {
                            console.error('Error generating signed URL:', error);
                            window.open(doc.file_url, '_blank', 'noopener,noreferrer');
                          }
                        }}
                        className="border-gray-600 text-gray-400 hover:text-[#0094da] hover:border-[#0094da] hover:bg-[#0094da]/10"
                      >
                        <ExternalLink className="w-3 h-3 mr-1" />
                        View Document
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredDocuments.length === 0 && (
          <div className="col-span-full">
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardContent className="py-16 text-center">
                <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No reference documents found</p>
                <p className="text-sm text-gray-500">
                  {searchTerm || categoryFilter !== 'All' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'No documents are available at the moment'
                  }
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}