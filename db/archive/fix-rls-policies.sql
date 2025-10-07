-- Fix RLS policies for initial setup
-- Run this in your Supabase SQL Editor

-- First, let's check if we need to disable RLS temporarily for setup
-- or create a service role function

-- Option 1: Create a service role function for initial setup
CREATE OR REPLACE FUNCTION create_initial_admin(
  p_user_id UUID,
  p_employee_number TEXT,
  p_position TEXT,
  p_department TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER -- This runs with elevated privileges
AS $$
BEGIN
  INSERT INTO staff_profiles (
    user_id,
    employee_number,
    position,
    department,
    status
  ) VALUES (
    p_user_id,
    p_employee_number,
    p_position,
    p_department,
    'Active'
  );
END;
$$;

-- Option 2: Temporarily disable RLS for staff_profiles during setup
-- (You can re-enable it after creating the first admin)

-- Disable RLS temporarily
ALTER TABLE staff_profiles DISABLE ROW LEVEL SECURITY;

-- After creating your first admin, re-enable RLS:
-- ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;

-- Option 3: Create a more permissive policy for initial setup
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own profile" ON staff_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON staff_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON staff_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON staff_profiles;

-- Create new policies that allow initial setup
CREATE POLICY "Allow initial setup" ON staff_profiles 
FOR ALL 
USING (true) -- Allow all operations during setup
WITH CHECK (true);

-- After setup is complete, you can replace this with more restrictive policies:
/*
-- More restrictive policies (run after setup)
DROP POLICY "Allow initial setup" ON staff_profiles;

CREATE POLICY "Users can view their own profile" ON staff_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON staff_profiles 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Users can update their own profile" ON staff_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can update all profiles" ON staff_profiles 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Admins can insert profiles" ON staff_profiles 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);
*/
