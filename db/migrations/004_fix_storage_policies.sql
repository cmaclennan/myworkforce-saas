-- Fix storage RLS policies for file uploads
-- This script updates the storage policies to allow proper file uploads

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "documents_write_own" ON storage.objects;
DROP POLICY IF EXISTS "documents_read_own" ON storage.objects;
DROP POLICY IF EXISTS "documents_update_own" ON storage.objects;
DROP POLICY IF EXISTS "documents_delete_own" ON storage.objects;

DROP POLICY IF EXISTS "training_write_own" ON storage.objects;
DROP POLICY IF EXISTS "training_read_own" ON storage.objects;
DROP POLICY IF EXISTS "training_update_own" ON storage.objects;
DROP POLICY IF EXISTS "training_delete_own" ON storage.objects;

-- Create new policies for documents bucket
CREATE POLICY "documents_write_own" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "documents_read_own" ON storage.objects
FOR SELECT USING (
  bucket_id = 'documents' 
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR public.is_admin(auth.uid())
  )
);

CREATE POLICY "documents_update_own" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "documents_delete_own" ON storage.objects
FOR DELETE USING (
  bucket_id = 'documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create new policies for training bucket
CREATE POLICY "training_write_own" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'training' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "training_read_own" ON storage.objects
FOR SELECT USING (
  bucket_id = 'training' 
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR public.is_admin(auth.uid())
  )
);

CREATE POLICY "training_update_own" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'training' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "training_delete_own" ON storage.objects
FOR DELETE USING (
  bucket_id = 'training' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create new policies for references bucket (public read, admin write)
CREATE POLICY "references_write_admin" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'references' 
  AND public.is_admin(auth.uid())
);

CREATE POLICY "references_read_public" ON storage.objects
FOR SELECT USING (
  bucket_id = 'references'
);

CREATE POLICY "references_update_admin" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'references' 
  AND public.is_admin(auth.uid())
);

CREATE POLICY "references_delete_admin" ON storage.objects
FOR DELETE USING (
  bucket_id = 'references' 
  AND public.is_admin(auth.uid())
);

-- Ensure RLS is enabled on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
