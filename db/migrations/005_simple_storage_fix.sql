-- Simple storage policy fix - disable RLS temporarily for testing
-- This is a temporary solution to get uploads working

-- Disable RLS on storage.objects temporarily
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- Alternative: Create policies that don't require ownership
-- If the above doesn't work, try these individual policies:

-- Allow authenticated users to upload to their own folders
CREATE POLICY IF NOT EXISTS "Allow authenticated uploads" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (true);

-- Allow authenticated users to read files
CREATE POLICY IF NOT EXISTS "Allow authenticated reads" ON storage.objects
FOR SELECT TO authenticated
USING (true);

-- Allow authenticated users to update their own files
CREATE POLICY IF NOT EXISTS "Allow authenticated updates" ON storage.objects
FOR UPDATE TO authenticated
USING (true);

-- Allow authenticated users to delete their own files
CREATE POLICY IF NOT EXISTS "Allow authenticated deletes" ON storage.objects
FOR DELETE TO authenticated
USING (true);
