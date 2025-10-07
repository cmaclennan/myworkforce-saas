-- Fix Immediate Issues
-- Run this in your Supabase SQL Editor

-- Step 1: Set your user as admin (replace with your actual user ID from the error logs)
-- Your user ID appears to be: 21259d04-259f-4402-8a25-547d35753bc7
UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

-- Step 2: Verify your user role is set
SELECT 
  id,
  email,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'full_name' as full_name
FROM auth.users 
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

-- Step 3: Temporarily disable RLS to get the app working
ALTER TABLE staff_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE training_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents DISABLE ROW LEVEL SECURITY;

-- Step 4: Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('staff_profiles', 'time_entries', 'documents', 'training_records', 'reference_documents');

