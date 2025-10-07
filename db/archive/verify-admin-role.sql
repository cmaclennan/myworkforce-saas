-- Verify admin role is set correctly
-- Run this in your Supabase SQL Editor

-- Check if your user has admin role in auth metadata
SELECT 
  id,
  email,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'full_name' as full_name,
  raw_user_meta_data
FROM auth.users 
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

-- If the role is not 'admin', run this to set it:
UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

-- Verify the update
SELECT 
  id,
  email,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'full_name' as full_name
FROM auth.users 
WHERE id = '21259d04-259f-4402-8a25-547d35753bc7';

