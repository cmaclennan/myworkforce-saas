-- Check staff_profiles table schema and constraints
-- Run this in your Supabase SQL Editor to understand the exact structure

-- Check table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'staff_profiles' 
ORDER BY ordinal_position;

-- Check constraints on the table
SELECT 
    conname as constraint_name,
    contype as constraint_type,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'staff_profiles'::regclass;

-- Check what values are currently in the status column
SELECT DISTINCT status, COUNT(*) as count
FROM staff_profiles 
GROUP BY status;

-- Check if there are any existing records
SELECT COUNT(*) as total_records FROM staff_profiles;

