-- Quick Fix: Disable RLS for all tables
-- Run this in your Supabase SQL Editor to get the app working immediately

-- Disable RLS for all tables
ALTER TABLE staff_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE training_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('staff_profiles', 'time_entries', 'documents', 'training_records', 'reference_documents');

