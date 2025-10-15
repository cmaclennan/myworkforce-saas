-- Add helper function to detect admin role via JWT claims
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  select coalesce((auth.jwt() ->> 'role') = 'admin', false);
$$;

-- Enable RLS if not already
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;

-- Drop conflicting policies if exist
DROP POLICY IF EXISTS "admin can update any time entries" ON public.time_entries;

-- Admins can update any time entry
CREATE POLICY "admin can update any time entries" ON public.time_entries
  FOR UPDATE USING (public.is_admin())
  WITH CHECK (public.is_admin());


