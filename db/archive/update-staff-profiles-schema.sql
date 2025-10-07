-- Update staff_profiles table to include email field
-- Run this in your Supabase SQL Editor

-- Add email column to staff_profiles if it doesn't exist
ALTER TABLE staff_profiles 
ADD COLUMN IF NOT EXISTS email VARCHAR(255);

-- Add full_name column if it doesn't exist
ALTER TABLE staff_profiles 
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);

-- Update existing records with email and full_name from auth.users
UPDATE staff_profiles 
SET 
  email = auth.users.email,
  full_name = auth.users.raw_user_meta_data->>'full_name'
FROM auth.users 
WHERE staff_profiles.user_id = auth.users.id;

-- Verify the update
SELECT 
  sp.user_id,
  sp.email,
  sp.full_name,
  sp.role,
  sp.position,
  sp.department
FROM staff_profiles sp
LIMIT 5;

