import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, X, FileText, AlertCircle, CheckCircle2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "../lib/supabaseClient";

interface FileUploadProps {
  bucket: string;
  folder?: string;
  onUploadComplete?: (fileUrl: string, fileName: string) => void;
  onUploadError?: (error: string) => void;
  acceptedTypes?: string;
  maxSizeMB?: number;
  className?: string;
}

export default function FileUpload({
  bucket,
  folder = "",
  onUploadComplete,
  onUploadError,
  acceptedTypes = "*",
  maxSizeMB = 10,
  className = ""
}: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = folder ? `${folder}/${fileName}` : fileName;

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (error) throw error;

      // Generate a signed URL for private buckets or public URL for public buckets
      let fileUrl: string;
      
      if (bucket === 'references') {
        // References bucket is public
        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(filePath);
        fileUrl = publicUrl;
      } else {
        // Documents and training buckets are private - use signed URLs
        const { data: signedUrlData, error: signedUrlError } = await supabase.storage
          .from(bucket)
          .createSignedUrl(filePath, 60 * 60 * 24 * 365); // 1 year expiry
        
        if (signedUrlError) {
          console.error('Error creating signed URL:', signedUrlError);
          // Fallback to public URL if signed URL fails
          const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(filePath);
          fileUrl = publicUrl;
        } else {
          fileUrl = signedUrlData.signedUrl;
        }
      }

      console.log('Generated file URL:', fileUrl);
      console.log('Bucket:', bucket);
      console.log('File path:', filePath);

      return { fileUrl, fileName: file.name, filePath };
    },
    onSuccess: (data) => {
      setUploadStatus("success");
      setSelectedFile(null);
      onUploadComplete?.(data.fileUrl, data.fileName);
      setTimeout(() => setUploadStatus("idle"), 3000);
    },
    onError: (error) => {
      setUploadStatus("error");
      const errorMsg = (error as Error).message;
      setErrorMessage(errorMsg);
      onUploadError?.(errorMsg);
      setTimeout(() => {
        setUploadStatus("idle");
        setErrorMessage("");
      }, 5000);
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setErrorMessage(`File size must be less than ${maxSizeMB}MB`);
      setUploadStatus("error");
      return;
    }

    setSelectedFile(file);
    setUploadStatus("idle");
    setErrorMessage("");
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploading(true);
    try {
      await uploadMutation.mutateAsync(selectedFile);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadStatus("idle");
    setErrorMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 hover:border-[#0094da]/50 transition-colors">
        <div className="text-center">
          <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <div className="space-y-2">
            <Label htmlFor="file-upload" className="cursor-pointer">
              <span className="text-white font-medium">Choose a file</span>
              <span className="text-gray-400"> or drag and drop</span>
            </Label>
            <p className="text-sm text-gray-500">
              {acceptedTypes === "*" ? "Any file type" : `Accepted: ${acceptedTypes}`} • Max {maxSizeMB}MB
            </p>
          </div>
          <Input
            ref={fileInputRef}
            id="file-upload"
            type="file"
            accept={acceptedTypes}
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {selectedFile && (
        <div className="bg-black/50 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-white font-medium">{selectedFile.name}</p>
                <p className="text-sm text-gray-400">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
              >
                {uploading ? "Uploading..." : "Upload"}
              </Button>
              <Button
                onClick={handleRemoveFile}
                variant="outline"
                size="sm"
                className="border-gray-600 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {uploadStatus === "success" && (
        <Alert className="bg-green-500/10 border-green-500/50">
          <CheckCircle2 className="w-4 h-4 text-green-400" />
          <AlertDescription className="text-green-200">
            File uploaded successfully!
          </AlertDescription>
        </Alert>
      )}

      {uploadStatus === "error" && (
        <Alert className="bg-red-500/10 border-red-500/50">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <AlertDescription className="text-red-200">
            {errorMessage || "Upload failed. Please try again."}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
