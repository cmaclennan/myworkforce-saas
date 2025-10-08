import React, { useState } from "react";
import { useAuthV2 } from '../app/AuthProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listMyTrainingRecords } from '../entities/training';
import { GraduationCap, ExternalLink, AlertTriangle, Plus, X, Edit, Trash2 } from 'lucide-react';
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
  'License': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  'Certification': 'bg-purple-500/20 text-purple-400 border-purple-500/50',
  'Course': 'bg-blue-500/20 text-blue-400 border-blue-500/50',
  'Safety Training': 'bg-red-500/20 text-red-400 border-red-500/50',
  'On-the-job Training': 'bg-green-500/20 text-green-400 border-green-500/50',
  'Other': 'bg-gray-500/20 text-gray-400 border-gray-500/50',
};

function getExpiryStatus(expiryDate: string | null) {
  if (!expiryDate) return null;
  const daysLeft = differenceInDays(new Date(expiryDate), new Date());
  if (daysLeft < 0) return { text: 'Expired', color: 'bg-red-500/20 text-red-400 border-red-500/50', urgent: true };
  if (daysLeft <= 60) return { text: `Expires in ${daysLeft}d`, color: 'bg-orange-500/20 text-orange-400 border-orange-500/50', urgent: true };
  return { text: `Expires ${format(new Date(expiryDate), 'MMM yyyy')}`, color: 'bg-green-500/20 text-green-400 border-green-500/50', urgent: false };
}

export default function MyTraining() {
  const { user } = useAuthV2();
  const queryClient = useQueryClient();
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [editingTraining, setEditingTraining] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState("");
  const [trainingData, setTrainingData] = useState({
    training_name: "",
    training_type: "Other",
    provider: "",
    completion_date: "",
    expiry_date: "",
    certificate_number: "",
    notes: ""
  });

  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['training_records', user?.id],
    queryFn: () => listMyTrainingRecords(user!.id),
  });

  const createTrainingMutation = useMutation({
    mutationFn: async (data: any) => {
      const { data: result, error } = await supabase
        .from('training_records')
        .insert({
          user_id: user!.id,
          training_name: data.training_name,
          training_type: data.training_type,
          provider: data.provider || null,
          completion_date: data.completion_date,
          expiry_date: data.expiry_date || null,
          certificate_number: data.certificate_number || null,
          file_url: data.file_url || null,
          notes: data.notes || null
        })
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training_records', user?.id] });
      setShowUploadForm(false);
      setUploadedFileUrl("");
      setTrainingData({
        training_name: "",
        training_type: "Other",
        provider: "",
        completion_date: "",
        expiry_date: "",
        certificate_number: "",
        notes: ""
      });
    }
  });

  const updateTrainingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      const { data: result, error } = await supabase
        .from('training_records')
        .update({
          training_name: data.training_name,
          training_type: data.training_type,
          provider: data.provider || null,
          completion_date: data.completion_date,
          expiry_date: data.expiry_date || null,
          certificate_number: data.certificate_number || null,
          file_url: data.file_url || undefined,
          notes: data.notes || null
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training_records', user?.id] });
      setEditingTraining(null);
      setUploadedFileUrl("");
      setTrainingData({
        training_name: "",
        training_type: "Other",
        provider: "",
        completion_date: "",
        expiry_date: "",
        certificate_number: "",
        notes: ""
      });
    }
  });

  const deleteTrainingMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('training_records')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training_records', user?.id] });
    }
  });

  const handleUploadComplete = (fileUrl: string, fileName: string) => {
    setUploadedFileUrl(fileUrl);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFileUrl && !editingTraining) return;
    
    if (editingTraining) {
      updateTrainingMutation.mutate({
        id: editingTraining.id,
        data: {
          ...trainingData,
          file_url: uploadedFileUrl || editingTraining.file_url
        }
      });
    } else {
      createTrainingMutation.mutate({
        ...trainingData,
        file_url: uploadedFileUrl || null
      });
    }
  };

  const handleEdit = (training: any) => {
    setEditingTraining(training);
    setTrainingData({
      training_name: training.training_name,
      training_type: training.training_type,
      provider: training.provider || "",
      completion_date: training.completion_date || "",
      expiry_date: training.expiry_date || "",
      certificate_number: training.certificate_number || "",
      notes: training.notes || ""
    });
    setUploadedFileUrl("");
    setShowUploadForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this training record?')) {
      deleteTrainingMutation.mutate(id);
    }
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>;
  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>;
  if (error) return <div className="p-6 text-red-400">Failed to load training records</div>;

  const expiringSoon = data?.filter(t => {
    const status = getExpiryStatus(t.expiry_date);
    return status?.urgent;
  }) || [];

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">My Training & Licenses</h1>
            <p className="text-gray-400">Track your certifications and qualifications</p>
          </div>
          <Button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Training Record
          </Button>
        </div>

        {expiringSoon.length > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/50 rounded mb-6">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-400 mt-0.5" />
                <div>
                  <h3 className="text-orange-400 font-semibold mb-1">Action Required</h3>
                  <p className="text-gray-300">
                    {expiringSoon.length} certification{expiringSoon.length > 1 ? 's' : ''} expiring soon or expired. Please renew to maintain compliance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {showUploadForm && (
          <Card className="bg-[#0a0a0a] border-gray-800 mb-8">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-white">
                  {editingTraining ? "Edit Training Record" : "Add Training Record"}
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowUploadForm(false);
                    setEditingTraining(null);
                    setUploadedFileUrl("");
                    setTrainingData({
                      training_name: "",
                      training_type: "Other",
                      provider: "",
                      completion_date: "",
                      expiry_date: "",
                      certificate_number: "",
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
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Training/Certification Name *</Label>
                    <Input
                      value={trainingData.training_name}
                      onChange={(e) => setTrainingData({ ...trainingData, training_name: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="e.g., First Aid Certificate"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Training Type *</Label>
                    <Select
                      value={trainingData.training_type}
                      onValueChange={(value) => setTrainingData({ ...trainingData, training_type: value })}
                    >
                      <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0a0a0a] border-gray-800">
                        <SelectItem value="License" className="text-white">License</SelectItem>
                        <SelectItem value="Certification" className="text-white">Certification</SelectItem>
                        <SelectItem value="Course" className="text-white">Course</SelectItem>
                        <SelectItem value="Safety Training" className="text-white">Safety Training</SelectItem>
                        <SelectItem value="On-the-job Training" className="text-white">On-the-job Training</SelectItem>
                        <SelectItem value="Other" className="text-white">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Provider/Organization</Label>
                    <Input
                      value={trainingData.provider}
                      onChange={(e) => setTrainingData({ ...trainingData, provider: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="e.g., Red Cross, TAFE"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Certificate Number</Label>
                    <Input
                      value={trainingData.certificate_number}
                      onChange={(e) => setTrainingData({ ...trainingData, certificate_number: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="Certificate or license number"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Completion Date *</Label>
                    <Input
                      type="date"
                      value={trainingData.completion_date}
                      onChange={(e) => setTrainingData({ ...trainingData, completion_date: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Expiry Date (Optional)</Label>
                    <Input
                      type="date"
                      value={trainingData.expiry_date}
                      onChange={(e) => setTrainingData({ ...trainingData, expiry_date: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                </div>

                {!editingTraining && (
                  <FileUpload
                    bucket="training"
                    folder={user.id}
                    onUploadComplete={handleUploadComplete}
                    acceptedTypes=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    maxSizeMB={10}
                  />
                )}

                <div>
                  <Label className="text-gray-400">Notes (Optional)</Label>
                  <Textarea
                    value={trainingData.notes}
                    onChange={(e) => setTrainingData({ ...trainingData, notes: e.target.value })}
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
                    disabled={createTrainingMutation.isPending || updateTrainingMutation.isPending}
                    className="bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold"
                  >
                    {editingTraining 
                      ? (updateTrainingMutation.isPending ? "Updating..." : "Update Training Record")
                      : (createTrainingMutation.isPending ? "Saving..." : "Save Training Record")
                    }
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.map((training) => {
            const expiryStatus = getExpiryStatus(training.expiry_date);
            return (
              <Card
                key={training.id}
                className={`bg-[#0a0a0a] border border-gray-800 hover:border-[#0094da]/50 transition-all duration-300 ${
                  expiryStatus?.urgent ? 'border-orange-500/30' : ''
                }`}
              >
                <CardContent className="p-6">
                  <div className="mb-4">
                    <div className="flex items-start gap-3 mb-3">
                      <GraduationCap className="w-5 h-5 text-[#a6ce39] mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-semibold text-base break-words">{training.training_name}</div>
                        {training.provider && (
                          <p className="text-sm text-gray-500 mt-1">{training.provider}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(training)}
                        className="border-gray-600 text-gray-400 hover:text-[#0094da] hover:border-[#0094da] hover:bg-[#0094da]/10 p-1 h-8 w-8"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(training.id)}
                        className="border-gray-600 text-gray-400 hover:text-red-400 hover:border-red-500 hover:bg-red-500/10 p-1 h-8 w-8"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex gap-2 flex-wrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${typeColors[training.training_type]}`}>
                        {training.training_type}
                      </span>
                      {expiryStatus && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${expiryStatus.color}`}>
                          {expiryStatus.text}
                        </span>
                      )}
                    </div>
                    <div className="text-sm space-y-1">
                      <p className="text-gray-400">
                        Completed: <span className="text-white">{format(new Date(training.completion_date), 'MMM d, yyyy')}</span>
                      </p>
                      {training.certificate_number && (
                        <p className="text-gray-400">
                          Cert #: <span className="text-white">{training.certificate_number}</span>
                        </p>
                      )}
                    </div>
                    {training.notes && (
                      <p className="text-sm text-gray-400">{training.notes}</p>
                    )}
                    {training.file_url && (
                      <button
                        onClick={async () => {
                          try {
                            const parsed = parseStorageUrl(training.file_url);
                            if (parsed) {
                              const signedUrl = await getFileUrl(parsed.bucket, parsed.filePath);
                              window.open(signedUrl, '_blank', 'noopener,noreferrer');
                            } else {
                              window.open(training.file_url, '_blank', 'noopener,noreferrer');
                            }
                          } catch (error) {
                            console.error('Error generating signed URL:', error);
                            window.open(training.file_url, '_blank', 'noopener,noreferrer');
                          }
                        }}
                        className="flex items-center gap-2 text-[#0094da] hover:text-[#0094da]/80 text-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        View Certificate
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {(!data || data.length === 0) && !showUploadForm && (
            <div className="col-span-full">
              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="py-16 text-center">
                  <GraduationCap className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">No training records yet</p>
                  <Button
                    onClick={() => setShowUploadForm(true)}
                    className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Training Record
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