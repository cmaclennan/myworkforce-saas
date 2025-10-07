-- Update existing staff profile with email and full_name
-- Run this in your Supabase SQL Editor

-- First, let's see what's currently in the profile
SELECT 
  user_id,
  email,
  full_name,
  position,
  department,
  status
FROM staff_profiles 
WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7';

-- Add missing columns if they don't exist
ALTER TABLE staff_profiles 
ADD COLUMN IF NOT EXISTS email VARCHAR(255),
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);

-- Update the existing profile with email and full_name from auth.users
UPDATE staff_profiles 
SET 
  email = auth.users.email,
  full_name = COALESCE(auth.users.raw_user_meta_data->>'full_name', auth.users.email)
FROM auth.users 
WHERE staff_profiles.user_id = auth.users.id 
AND staff_profiles.user_id = '21259d04-259f-4402-8a25-547d35753bc7';

-- Verify the update worked
SELECT 
  user_id,
  email,
  full_name,
  position,
  department,
  status
FROM staff_profiles 
WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7';

