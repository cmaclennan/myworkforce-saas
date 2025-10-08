import React, { useState } from "react";
import { useAuthV2 } from '../app/AuthProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listMyDocuments } from '../entities/documents';
import { FileText, ExternalLink, Plus, X, Edit, Trash2 } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import FileUpload from "../components/FileUpload";
import { supabase } from "../lib/supabaseClient";
import { getFileUrl, parseStorageUrl } from '../lib/storageUtils';

const typeColors: Record<string, string> = {
  'Contract': 'bg-blue-500/20 text-blue-400 border-blue-500/50',
  'ID': 'bg-purple-500/20 text-purple-400 border-purple-500/50',
  'Tax Form': 'bg-green-500/20 text-green-400 border-green-500/50',
  'License': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  'Certificate': 'bg-pink-500/20 text-pink-400 border-pink-500/50',
  'Medical': 'bg-red-500/20 text-red-400 border-red-500/50',
  'Insurance': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50',
  'Other': 'bg-gray-500/20 text-gray-400 border-gray-500/50',
};

function getExpiryStatus(expiryDate: string | null) {
  if (!expiryDate) return null;
  const daysLeft = differenceInDays(new Date(expiryDate), new Date());
  if (daysLeft < 0) return { text: 'Expired', color: 'bg-red-500/20 text-red-400 border-red-500/50' };
  if (daysLeft <= 30) return { text: `${daysLeft}d left`, color: 'bg-orange-500/20 text-orange-400 border-orange-500/50' };
  return { text: format(new Date(expiryDate), 'MMM yyyy'), color: 'bg-gray-600/20 text-gray-400 border-gray-600/50' };
}

export default function MyDocuments() {
  const { user } = useAuthV2();
  const queryClient = useQueryClient();
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState("");
  const [documentData, setDocumentData] = useState({
    document_name: "",
    document_type: "Other",
    expiry_date: "",
    notes: ""
  });

  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['documents', user?.id],
    queryFn: () => listMyDocuments(user!.id),
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: any) => {
      const { data: result, error } = await supabase
        .from('documents')
        .insert({
          user_id: user!.id,
          document_name: data.document_name,
          document_type: data.document_type,
          file_url: data.file_url,
          expiry_date: data.expiry_date || null,
          notes: data.notes || null
        })
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', user?.id] });
      setShowUploadForm(false);
      setUploadedFileUrl("");
      setDocumentData({
        document_name: "",
        document_type: "Other",
        expiry_date: "",
        notes: ""
      });
    }
  });

  const updateDocumentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      const { data: result, error } = await supabase
        .from('documents')
        .update({
          document_name: data.document_name,
          document_type: data.document_type,
          file_url: data.file_url || undefined,
          expiry_date: data.expiry_date || null,
          notes: data.notes || null
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', user?.id] });
      setEditingDoc(null);
      setUploadedFileUrl("");
      setDocumentData({
        document_name: "",
        document_type: "Other",
        expiry_date: "",
        notes: ""
      });
    }
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', user?.id] });
    }
  });

  const handleUploadComplete = (fileUrl: string, fileName: string) => {
    setUploadedFileUrl(fileUrl);
    setDocumentData(prev => ({ ...prev, document_name: fileName }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFileUrl && !editingDoc) return;
    
    if (editingDoc) {
      updateDocumentMutation.mutate({
        id: editingDoc.id,
        data: {
          ...documentData,
          file_url: uploadedFileUrl || editingDoc.file_url
        }
      });
    } else {
      createDocumentMutation.mutate({
        ...documentData,
        file_url: uploadedFileUrl
      });
    }
  };

  const handleEdit = (doc: any) => {
    setEditingDoc(doc);
    setDocumentData({
      document_name: doc.document_name,
      document_type: doc.document_type,
      expiry_date: doc.expiry_date || "",
      notes: doc.notes || ""
    });
    setUploadedFileUrl("");
    setShowUploadForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      deleteDocumentMutation.mutate(id);
    }
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>;
  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>;
  if (error) return <div className="p-6 text-red-400">Failed to load documents</div>;

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">My Documents</h1>
            <p className="text-gray-400">Manage your personal files</p>
          </div>
          <Button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Upload Document
          </Button>
        </div>

        {showUploadForm && (
          <Card className="bg-[#0a0a0a] border-gray-800 mb-8">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-white">
                  {editingDoc ? "Edit Document" : "Upload New Document"}
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowUploadForm(false);
                    setEditingDoc(null);
                    setUploadedFileUrl("");
                    setDocumentData({
                      document_name: "",
                      document_type: "Other",
                      expiry_date: "",
                      notes: ""
                    });
                  }}
                  className="border-gray-600 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {!editingDoc && (
                  <FileUpload
                    bucket="documents"
                    folder={user.id}
                    onUploadComplete={handleUploadComplete}
                    acceptedTypes=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    maxSizeMB={10}
                  />
                )}

                {(uploadedFileUrl || editingDoc) && (
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-400">Document Name *</Label>
                        <Input
                          value={documentData.document_name}
                          onChange={(e) => setDocumentData({ ...documentData, document_name: e.target.value })}
                          className="bg-black/50 border-gray-700 text-white mt-1"
                          placeholder="Enter document name"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400">Document Type *</Label>
                        <Select
                          value={documentData.document_type}
                          onValueChange={(value) => setDocumentData({ ...documentData, document_type: value })}
                        >
                          <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0a0a0a] border-gray-800">
                            <SelectItem value="Contract" className="text-white">Contract</SelectItem>
                            <SelectItem value="ID" className="text-white">ID</SelectItem>
                            <SelectItem value="Tax Form" className="text-white">Tax Form</SelectItem>
                            <SelectItem value="License" className="text-white">License</SelectItem>
                            <SelectItem value="Certificate" className="text-white">Certificate</SelectItem>
                            <SelectItem value="Medical" className="text-white">Medical</SelectItem>
                            <SelectItem value="Insurance" className="text-white">Insurance</SelectItem>
                            <SelectItem value="Other" className="text-white">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-400">Expiry Date (Optional)</Label>
                      <Input
                        type="date"
                        value={documentData.expiry_date}
                        onChange={(e) => setDocumentData({ ...documentData, expiry_date: e.target.value })}
                        className="bg-black/50 border-gray-700 text-white mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-gray-400">Notes (Optional)</Label>
                      <Textarea
                        value={documentData.notes}
                        onChange={(e) => setDocumentData({ ...documentData, notes: e.target.value })}
                        className="bg-black/50 border-gray-700 text-white mt-1"
                        placeholder="Add any additional notes..."
                        rows={3}
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowUploadForm(false)}
                        className="border-gray-700 text-gray-400 hover:text-white"
                      >
                        Cancel
                      </Button>
                    <Button
                      type="submit"
                      disabled={createDocumentMutation.isPending || updateDocumentMutation.isPending}
                      className="bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold"
                    >
                      {editingDoc 
                        ? (updateDocumentMutation.isPending ? "Updating..." : "Update Document")
                        : (createDocumentMutation.isPending ? "Saving..." : "Save Document")
                      }
                    </Button>
                    </div>
                  </>
                )}
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.map((doc) => {
            const expiryStatus = getExpiryStatus(doc.expiry_date);
            return (
              <Card
                key={doc.id}
                className="bg-[#0a0a0a] border-gray-800 hover:border-[#0094da]/50 transition-all duration-300"
              >
                <CardContent className="p-6">
                  <div className="mb-4">
                    <div className="flex items-start gap-3 mb-3">
                      <FileText className="w-5 h-5 text-[#0094da] mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-semibold text-base break-words">{doc.document_name}</div>
                        <p className="text-sm text-gray-500 mt-1">
                          {format(new Date(doc.created_at), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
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
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex gap-2 flex-wrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${typeColors[doc.document_type]}`}>
                        {doc.document_type}
                      </span>
                      {expiryStatus && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${expiryStatus.color}`}>
                          {expiryStatus.text}
                        </span>
                      )}
                    </div>
                    {doc.notes && (
                      <p className="text-sm text-gray-400">{doc.notes}</p>
                    )}
                    <button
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
                      className="flex items-center gap-2 text-[#0094da] hover:text-[#0094da]/80 text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Document
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {(!data || data.length === 0) && !showUploadForm && (
            <div className="col-span-full">
              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="py-16 text-center">
                  <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">No documents uploaded yet</p>
                  <Button
                    onClick={() => setShowUploadForm(true)}
                    className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Upload Your First Document
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}