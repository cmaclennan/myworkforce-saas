# Supabase Storage Setup for H2O Warehouse

## 📁 **Required Storage Buckets**

Create these buckets in your Supabase Storage:

### **1. Documents Bucket**
- **Name**: `documents`
- **Public**: No (private)
- **Purpose**: Employee personal documents

### **2. Training Bucket**
- **Name**: `training`
- **Public**: No (private)
- **Purpose**: Training certificates and records

### **3. References Bucket**
- **Name**: `references`
- **Public**: Yes (public)
- **Purpose**: Company reference documents

## 🔧 **Setup Steps**

### **Step 1: Create Buckets**
1. Go to Supabase Dashboard → Storage
2. Click "Create a new bucket"
3. Create each bucket with the settings above

### **Step 2: Set Bucket Policies**
Run this SQL in your Supabase SQL Editor:

```sql
-- Documents bucket policies (private)
CREATE POLICY "Users can upload their own documents" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own documents" ON storage.objects
FOR SELECT USING (
  bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Training bucket policies (private)
CREATE POLICY "Users can upload their own training files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'training' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own training files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'training' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- References bucket policies (public)
CREATE POLICY "Anyone can view reference documents" ON storage.objects
FOR SELECT USING (bucket_id = 'references');

CREATE POLICY "Admins can manage reference documents" ON storage.objects
FOR ALL USING (
  bucket_id = 'references' AND 
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);
```

### **Step 3: Test File Upload**
1. Go to My Documents page
2. Try uploading a test document
3. Verify it appears in the documents bucket

## 🎯 **Expected Results**

After setup:
- ✅ **File uploads work** for documents and training
- ✅ **Reference documents** are publicly accessible
- ✅ **Proper security** - users can only access their own files
- ✅ **Admin access** - admins can manage all files

