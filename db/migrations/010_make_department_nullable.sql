-- Make department field nullable so it can be assigned by admin later
-- Department should not be required during signup/invitation

-- First, drop the check constraint if it exists
ALTER TABLE public.staff_profiles 
  DROP CONSTRAINT IF EXISTS staff_profiles_department_check;

-- Make department nullable
ALTER TABLE public.staff_profiles 
  ALTER COLUMN department DROP NOT NULL;

-- Optionally, you can recreate the check constraint to only validate when department IS provided
-- This allows NULL but validates the value if one is set
ALTER TABLE public.staff_profiles
  ADD CONSTRAINT staff_profiles_department_check 
  CHECK (department IS NULL OR department IN ('Pool Services', 'LPG Delivery'));

