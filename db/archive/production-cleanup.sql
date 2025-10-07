-- Production Cleanup for H2O Warehouse Staff Portal
-- Run this in your Supabase SQL Editor

-- Step 1: Remove all sample/temporary data
DELETE FROM reference_documents WHERE file_url LIKE '%example.com%';

-- Step 2: Add email and full_name columns to staff_profiles if missing
ALTER TABLE staff_profiles 
ADD COLUMN IF NOT EXISTS email VARCHAR(255),
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);

-- Step 3: Update existing staff profiles with real data from auth.users
UPDATE staff_profiles 
SET 
  email = auth.users.email,
  full_name = auth.users.raw_user_meta_data->>'full_name'
FROM auth.users 
WHERE staff_profiles.user_id = auth.users.id;

-- Step 4: Verify data cleanup
SELECT COUNT(*) as reference_docs_count FROM reference_documents;
SELECT COUNT(*) as staff_profiles_count FROM staff_profiles;
SELECT COUNT(*) as staff_profiles_with_email FROM staff_profiles WHERE email IS NOT NULL;

-- Step 5: Check for any remaining placeholder data
SELECT * FROM reference_documents WHERE file_url LIKE '%example%' OR title LIKE '%sample%' OR title LIKE '%test%';
SELECT * FROM staff_profiles WHERE full_name LIKE '%test%' OR email LIKE '%example%';

