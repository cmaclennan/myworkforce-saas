-- Simple storage policies for file uploads
-- Run this after deleting existing policies

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Documents bucket policies
CREATE POLICY "documents_authenticated_access" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'documents')
WITH CHECK (bucket_id = 'documents');

-- Training bucket policies  
CREATE POLICY "training_authenticated_access" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'training')
WITH CHECK (bucket_id = 'training');

-- References bucket policies
CREATE POLICY "references_public_read" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'references');

CREATE POLICY "references_authenticated_write" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'references')
WITH CHECK (bucket_id = 'references');
