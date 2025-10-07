-- Fix User Profile Issue
-- Run this in your Supabase SQL Editor to ensure your user has a proper staff profile

-- First, let's check the current table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'staff_profiles' 
ORDER BY ordinal_position;

-- Check if staff profile exists for your user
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

-- If no profile exists, create one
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
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7'
AND NOT EXISTS (
  SELECT 1 FROM staff_profiles WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7'
);

-- Update existing profile with email and full_name if missing
UPDATE staff_profiles 
SET 
  email = auth.users.email,
  full_name = COALESCE(auth.users.raw_user_meta_data->>'full_name', auth.users.email)
FROM auth.users 
WHERE staff_profiles.user_id = auth.users.id 
AND staff_profiles.user_id = '21259d04-259f-4402-8a25-547d35753bc7'
AND (staff_profiles.email IS NULL OR staff_profiles.full_name IS NULL);

-- Verify the profile was created/updated
SELECT 
  user_id,
  email,
  full_name,
  position,
  department,
  status
FROM staff_profiles 
WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7';
