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

-- Create index for faster lookups
CREATE INDEX idx_invitations_email ON public.invitations(email);
CREATE INDEX idx_invitations_token ON public.invitations(token);

-- RLS policies
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view invitations (needed for signup validation)
CREATE POLICY "Anyone can view invitations" ON public.invitations
  FOR SELECT USING (true);

-- Allow authenticated users to create invitations (admins will create them)
CREATE POLICY "Authenticated users can create invitations" ON public.invitations
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow anyone to update invitations (needed for marking as used during signup)
CREATE POLICY "Anyone can update invitations" ON public.invitations
  FOR UPDATE USING (NOT used AND expires_at > NOW());

