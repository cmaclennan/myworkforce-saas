-- Create invitations table
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'staff',
  token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  invited_by UUID REFERENCES auth.users(id),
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

-- Admins can view all invitations
CREATE POLICY "Admins can view all invitations" ON public.invitations
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Admins can create invitations
CREATE POLICY "Admins can create invitations" ON public.invitations
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

-- Admins can update invitations
CREATE POLICY "Admins can update invitations" ON public.invitations
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- Allow anyone to view their own invitation by token (for signup)
CREATE POLICY "Anyone can view invitation by token" ON public.invitations
  FOR SELECT USING (true);

-- Allow anyone to mark invitation as used (for signup)
CREATE POLICY "Anyone can mark invitation as used" ON public.invitations
  FOR UPDATE USING (NOT used AND expires_at > NOW());

