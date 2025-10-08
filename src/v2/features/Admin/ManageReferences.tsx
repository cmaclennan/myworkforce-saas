import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listReferenceDocuments } from '../../entities/references'
import { useAuthV2 } from '../../app/AuthProvider'
import { Settings, Plus, BookOpen, ExternalLink, Trash2, Edit, X } from 'lucide-react'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import FileUpload from "../../components/FileUpload"
import { supabase } from "../../lib/supabaseClient"
import { getFileUrl, parseStorageUrl } from '../../lib/storageUtils'

const categoryColors: Record<string, string> = {
  'Company Policy': 'bg-blue-500/20 text-blue-400 border-blue-500/50',
  'Handbook': 'bg-purple-500/20 text-purple-400 border-purple-500/50',
  'Training Material': 'bg-green-500/20 text-green-400 border-green-500/50',
  'Safety Protocol': 'bg-red-500/20 text-red-400 border-red-500/50',
  'Procedure': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  'Other': 'bg-gray-500/20 text-gray-400 border-gray-500/50',
}

export default function ManageReferences() {
  const { user } = useAuthV2()
  const queryClient = useQueryClient()
  const { data, isLoading, error } = useQuery({
    queryKey: ['reference_documents'],
    queryFn: listReferenceDocuments,
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingDoc, setEditingDoc] = useState(null)
  const [uploadedFileUrl, setUploadedFileUrl] = useState("")
  const [documentData, setDocumentData] = useState({
    title: "",
    category: "Company Policy",
    description: "",
    department_specific: "All"
  })

  const categories = ['All', ...Object.keys(categoryColors)]

  const createReferenceMutation = useMutation({
    mutationFn: async (data: any) => {
      const { data: result, error } = await supabase
        .from('reference_documents')
        .insert({
          title: data.title,
          category: data.category,
          description: data.description || null,
          file_url: data.file_url,
          department_specific: data.department_specific === 'All' ? null : data.department_specific,
          visible_to_all: data.department_specific === 'All'
        })
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reference_documents'] });
      setShowAddDialog(false);
      setUploadedFileUrl("");
      setDocumentData({
        title: "",
        category: "Company Policy",
        description: "",
        department_specific: "All"
      });
    }
  });

  const updateReferenceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      const { data: result, error } = await supabase
        .from('reference_documents')
        .update({
          title: data.title,
          category: data.category,
          description: data.description || null,
          file_url: data.file_url || undefined,
          department_specific: data.department_specific === 'All' ? null : data.department_specific,
          visible_to_all: data.department_specific === 'All'
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reference_documents'] });
      setEditingDoc(null);
      setUploadedFileUrl("");
      setDocumentData({
        title: "",
        category: "Company Policy",
        description: "",
        department_specific: "All"
      });
    }
  });

  const deleteReferenceMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('reference_documents')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reference_documents'] });
    }
  });

  const handleUploadComplete = (fileUrl: string, fileName: string) => {
    setUploadedFileUrl(fileUrl);
    setDocumentData(prev => ({ ...prev, title: fileName }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFileUrl && !editingDoc) return;
    
    if (editingDoc) {
      updateReferenceMutation.mutate({
        id: editingDoc.id,
        data: {
          ...documentData,
          file_url: uploadedFileUrl || editingDoc.file_url
        }
      });
    } else {
      createReferenceMutation.mutate({
        ...documentData,
        file_url: uploadedFileUrl
      });
    }
  };

  const handleEdit = (doc: any) => {
    setEditingDoc(doc);
    setDocumentData({
      title: doc.title,
      category: doc.category,
      description: doc.description || "",
      department_specific: doc.department_specific || "All"
    });
    setUploadedFileUrl("");
    setShowAddDialog(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this reference document?')) {
      deleteReferenceMutation.mutate(id);
    }
  };

  const filteredDocuments = useMemo(() => {
    if (!data) return []
    
    return data.filter(doc => {
      const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()))
      const matchesCategory = categoryFilter === 'All' || doc.category === categoryFilter
      
      return matchesSearch && matchesCategory
    })
  }, [data, searchTerm, categoryFilter])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>

  if (error) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="text-red-400">Error loading reference documents</div>
  </div>

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-black p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#0a0a0a] border border-gray-800 rounded">
            <div className="py-16 text-center">
              <Settings className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Admin access required</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Manage References</h1>
            <p className="text-gray-400">Create, edit and remove reference documents</p>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="bg-[#0094da] hover:bg-[#0094da]/80 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Reference
              </Button>
            </DialogTrigger>
            <DialogContent 
              className="bg-[#0a0a0a] border-gray-800 text-white max-w-2xl"
              aria-describedby="reference-dialog-description"
            >
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingDoc ? "Edit Reference Document" : "Add Reference Document"}
                </DialogTitle>
              </DialogHeader>
              <div id="reference-dialog-description" className="sr-only">
                Dialog for {editingDoc ? "editing" : "adding"} a reference document to the company library
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                {!editingDoc && (
                  <FileUpload
                    bucket="references"
                    onUploadComplete={handleUploadComplete}
                    acceptedTypes=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    maxSizeMB={10}
                  />
                )}

                {(uploadedFileUrl || editingDoc) && (
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-400">Document Title *</Label>
                        <Input
                          value={documentData.title}
                          onChange={(e) => setDocumentData({ ...documentData, title: e.target.value })}
                          className="bg-black/50 border-gray-700 text-white mt-1"
                          placeholder="e.g., Employee Handbook"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400">Category *</Label>
                        <Select
                          value={documentData.category}
                          onValueChange={(value) => setDocumentData({ ...documentData, category: value })}
                        >
                          <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.keys(categoryColors).map(category => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-400">Department Access</Label>
                      <Select
                        value={documentData.department_specific}
                        onValueChange={(value) => setDocumentData({ ...documentData, department_specific: value })}
                      >
                        <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="All">All Departments</SelectItem>
                          <SelectItem value="Administration">Administration</SelectItem>
                          <SelectItem value="Operations">Operations</SelectItem>
                          <SelectItem value="Sales">Sales</SelectItem>
                          <SelectItem value="Warehouse">Warehouse</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-gray-400">Description (Optional)</Label>
                      <Textarea
                        value={documentData.description}
                        onChange={(e) => setDocumentData({ ...documentData, description: e.target.value })}
                        className="bg-black/50 border-gray-700 text-white mt-1"
                        placeholder="Brief description of the document..."
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowAddDialog(false);
                          setEditingDoc(null);
                          setUploadedFileUrl("");
                          setDocumentData({
                            title: "",
                            category: "Company Policy",
                            description: "",
                            department_specific: "All"
                          });
                        }}
                        className="border-gray-700 text-gray-400 hover:text-white"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createReferenceMutation.isPending || updateReferenceMutation.isPending}
                        className="bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold"
                      >
                        {editingDoc 
                          ? (updateReferenceMutation.isPending ? "Updating..." : "Update Reference")
                          : (createReferenceMutation.isPending ? "Saving..." : "Save Reference")
                        }
                      </Button>
                    </div>
                  </>
                )}
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-black/50 border-gray-700 text-white"
              />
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

        {/* Documents Table */}
        <Card className="bg-[#0a0a0a] border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Reference Documents ({filteredDocuments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Document</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Category</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Department</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Created</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="border-b border-gray-800/50 hover:bg-gray-900/20">
                      <td className="py-4 px-4">
                        <div>
                          <div className="text-white font-medium">{doc.title}</div>
                          {doc.description && (
                            <div className="text-sm text-gray-500 mt-1 line-clamp-1">
                              {doc.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${categoryColors[doc.category]}`}>
                          {doc.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        {doc.department_specific || 'All'}
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        {format(new Date(doc.created_at), 'MMM d, yyyy')}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          {doc.file_url && (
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
                              className="border-gray-600 text-gray-400 hover:text-[#0094da] hover:border-[#0094da] hover:bg-[#0094da]/10 p-1 h-8 w-8"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(doc)}
                            className="border-gray-600 text-gray-400 hover:text-[#0094da] hover:border-[#0094da] hover:bg-[#0094da]/10 p-1 h-8 w-8"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(doc.id)}
                            className="border-gray-600 text-gray-400 hover:text-red-400 hover:border-red-500 hover:bg-red-500/10 p-1 h-8 w-8"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredDocuments.length === 0 && (
              <div className="py-16 text-center">
                <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No reference documents found</p>
                <p className="text-sm text-gray-500">
                  {searchTerm || categoryFilter !== 'All' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Get started by adding your first reference document'
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}