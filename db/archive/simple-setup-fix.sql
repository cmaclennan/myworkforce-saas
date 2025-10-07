-- Simple Setup Fix for H2O Warehouse Staff Portal
-- Run this in your Supabase SQL Editor

-- Step 1: Temporarily disable RLS for all tables
ALTER TABLE staff_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE training_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents DISABLE ROW LEVEL SECURITY;

-- Step 2: Create your first admin account using the setup page
-- (Go to your app and create the admin account now)

-- Step 3: After creating your admin account, re-enable RLS with proper policies
-- (Run this after you've created your first admin)

/*
-- Re-enable RLS after setup
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents ENABLE ROW LEVEL SECURITY;

-- Create proper RLS policies
CREATE POLICY "Users can view their own profile" ON staff_profiles 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON staff_profiles 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Users can update their own profile" ON staff_profiles 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can update all profiles" ON staff_profiles 
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Admins can insert profiles" ON staff_profiles 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

-- Similar policies for other tables...
CREATE POLICY "Users can view their own time entries" ON time_entries 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all time entries" ON time_entries 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Users can create their own time entries" ON time_entries 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own time entries" ON time_entries 
FOR UPDATE USING (auth.uid() = user_id);
*/

