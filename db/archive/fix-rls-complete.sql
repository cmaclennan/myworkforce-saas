-- Complete RLS Fix for H2O Warehouse Staff Portal
-- Run this in your Supabase SQL Editor

-- Step 1: Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view their own profile" ON staff_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON staff_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON staff_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON staff_profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON staff_profiles;
DROP POLICY IF EXISTS "Allow initial setup" ON staff_profiles;

DROP POLICY IF EXISTS "Users can view their own time entries" ON time_entries;
DROP POLICY IF EXISTS "Admins can view all time entries" ON time_entries;
DROP POLICY IF EXISTS "Users can create their own time entries" ON time_entries;
DROP POLICY IF EXISTS "Users can update their own time entries" ON time_entries;

DROP POLICY IF EXISTS "Users can view their own documents" ON documents;
DROP POLICY IF EXISTS "Admins can view all documents" ON documents;
DROP POLICY IF EXISTS "Users can create their own documents" ON documents;
DROP POLICY IF EXISTS "Users can update their own documents" ON documents;
DROP POLICY IF EXISTS "Users can delete their own documents" ON documents;

DROP POLICY IF EXISTS "Users can view their own training records" ON training_records;
DROP POLICY IF EXISTS "Admins can view all training records" ON training_records;
DROP POLICY IF EXISTS "Users can create their own training records" ON training_records;
DROP POLICY IF EXISTS "Users can update their own training records" ON training_records;
DROP POLICY IF EXISTS "Users can delete their own training records" ON training_records;

DROP POLICY IF EXISTS "All authenticated users can view public reference documents" ON reference_documents;
DROP POLICY IF EXISTS "Admins can manage reference documents" ON reference_documents;

-- Step 2: Enable RLS on all tables
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents ENABLE ROW LEVEL SECURITY;

-- Step 3: Create working RLS policies for staff_profiles
CREATE POLICY "staff_profiles_select_own" ON staff_profiles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "staff_profiles_select_admin" ON staff_profiles
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

CREATE POLICY "staff_profiles_update_own" ON staff_profiles
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "staff_profiles_update_admin" ON staff_profiles
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

CREATE POLICY "staff_profiles_insert_admin" ON staff_profiles
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

-- Step 4: Create working RLS policies for time_entries
CREATE POLICY "time_entries_select_own" ON time_entries
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "time_entries_select_admin" ON time_entries
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

CREATE POLICY "time_entries_insert_own" ON time_entries
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "time_entries_update_own" ON time_entries
FOR UPDATE USING (auth.uid() = user_id);

-- Step 5: Create working RLS policies for documents
CREATE POLICY "documents_select_own" ON documents
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "documents_select_admin" ON documents
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

CREATE POLICY "documents_insert_own" ON documents
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "documents_update_own" ON documents
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "documents_delete_own" ON documents
FOR DELETE USING (auth.uid() = user_id);

-- Step 6: Create working RLS policies for training_records
CREATE POLICY "training_records_select_own" ON training_records
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "training_records_select_admin" ON training_records
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

CREATE POLICY "training_records_insert_own" ON training_records
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "training_records_update_own" ON training_records
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "training_records_delete_own" ON training_records
FOR DELETE USING (auth.uid() = user_id);

-- Step 7: Create working RLS policies for reference_documents
CREATE POLICY "reference_documents_select_public" ON reference_documents
FOR SELECT USING (is_public = true);

CREATE POLICY "reference_documents_select_admin" ON reference_documents
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

CREATE POLICY "reference_documents_all_admin" ON reference_documents
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'role' = 'admin' OR auth.users.raw_user_meta_data->>'role' = 'Admin')
  )
);

-- Step 8: Verify policies are created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;

