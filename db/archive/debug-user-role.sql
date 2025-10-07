-- Debug User Role Issue
-- Run this in your Supabase SQL Editor to check your user role

-- Check your current user and role
SELECT 
  id,
  email,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'full_name' as full_name,
  raw_user_meta_data
FROM auth.users 
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

-- Also check if there's a staff profile for your user
SELECT 
  user_id,
  position,
  department,
  status
FROM staff_profiles 
WHERE user_id = '21259d04-259f-4402-8a25-547d35753bc7';

