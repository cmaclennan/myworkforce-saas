-- Test RLS Policies
-- Run this after applying the RLS fix to verify everything works

-- Test 1: Check if RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('staff_profiles', 'time_entries', 'documents', 'training_records', 'reference_documents');

-- Test 2: Check if policies exist
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;

-- Test 3: Check current user (run this as your admin user)
SELECT auth.uid() as current_user_id;

-- Test 4: Check user role
SELECT 
  id,
  email,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'full_name' as full_name
FROM auth.users 
WHERE id = auth.uid();

-- Test 5: Test staff_profiles access (should work for admin)
SELECT COUNT(*) as staff_profiles_count FROM staff_profiles;

-- Test 6: Test time_entries access (should work for admin)
SELECT COUNT(*) as time_entries_count FROM time_entries;

