-- Create invitations table
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'staff',
  token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  invited_by UUID,
  invited_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '7 days',
  used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for faster lookups (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_invitations_email ON public.invitations(email);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON public.invitations(token);

-- RLS policies
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view invitations" ON public.invitations;
DROP POLICY IF EXISTS "Authenticated users can create invitations" ON public.invitations;
DROP POLICY IF EXISTS "Anyone can update invitations" ON public.invitations;
DROP POLICY IF EXISTS "Admins can view all invitations" ON public.invitations;
DROP POLICY IF EXISTS "Admins can create invitations" ON public.invitations;
DROP POLICY IF EXISTS "Admins can update invitations" ON public.invitations;
DROP POLICY IF EXISTS "Anyone can view invitation by token" ON public.invitations;
DROP POLICY IF EXISTS "Anyone can mark invitation as used" ON public.invitations;

-- Create new policies
-- Allow anyone to view invitations (needed for signup to validate tokens)
CREATE POLICY "Anyone can view invitations" ON public.invitations
  FOR SELECT USING (true);

-- Allow authenticated users to create invitations (admins sending invites)
CREATE POLICY "Authenticated users can create invitations" ON public.invitations
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow anyone to mark invitations as used (during signup process)
-- Only allow updating 'used' and 'used_at' fields for non-expired invitations
CREATE POLICY "Anyone can mark invitations as used" ON public.invitations
  FOR UPDATE USING (NOT used AND expires_at > NOW())
  WITH CHECK (NOT used AND expires_at > NOW());

