-- Simple User Profile Fix
-- Run this in your Supabase SQL Editor

-- Add missing columns if they don't exist
ALTER TABLE staff_profiles 
ADD COLUMN IF NOT EXISTS email VARCHAR(255),
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);

-- Check if profile exists
SELECT 
  user_id,
  email,
  full_name,
  position,
  department,
  status
FROM staff_profiles 
WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7';

-- If no results above, run this to create the profile:
INSERT INTO staff_profiles (
  user_id,
  email,
  full_name,
  position,
  department,
  status
) 
SELECT 
  id,
  email,
  COALESCE(raw_user_meta_data->>'full_name', email),
  'Administrator',
  'Management',
  'active'
FROM auth.users 
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

-- If profile exists but missing email/full_name, run this:
UPDATE staff_profiles 
SET 
  email = auth.users.email,
  full_name = COALESCE(auth.users.raw_user_meta_data->>'full_name', auth.users.email)
FROM auth.users 
WHERE staff_profiles.user_id = auth.users.id 
AND staff_profiles.user_id = '21259d04-259f-4402-8a25-547d35753bc7'
AND (staff_profiles.email IS NULL OR staff_profiles.full_name IS NULL);

-- Verify the result
SELECT 
  user_id,
  email,
  full_name,
  position,
  department,
  status
FROM staff_profiles 
WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7';

