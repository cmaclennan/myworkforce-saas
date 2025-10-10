# Invitation System Migration

## Overview
This migration fixes the invitation flow by replacing localStorage-based invitations with a proper database-backed system.

## What Changed

### Before (Broken)
- Invitations stored in browser localStorage
- Only worked if user signed up on the same browser/device
- No way to validate or track invitations
- Staff profiles not created when localStorage was unavailable

### After (Fixed)
- Invitations stored in `invitations` table
- Works across any browser/device
- Secure token-based validation
- Proper tracking and expiration (7 days)
- Staff profiles always created correctly

## Migration Steps

### 1. Run the SQL Migration
Execute the migration file on your Supabase database:
```bash
# In Supabase SQL Editor, run:
db/migrations/009_invitations.sql
```

This creates:
- `invitations` table with proper RLS policies
- Indexes for fast lookups
- Automatic expiration after 7 days

### 2. Deploy Code Changes
The following files were updated:
- `src/v2/entities/invitations.ts` (new)
- `src/v2/components/InviteUserDialog.tsx`
- `src/v2/features/Signup.tsx`

### 3. Test the Flow

#### As Admin:
1. Go to Staff Management
2. Click "Invite Staff Member"
3. Fill in email, name, and role
4. Click "Send Invitation"
5. User receives email with signup link containing a token

#### As Invited User:
1. Click the link in email (e.g., `https://yourapp.com/signup?token=abc-123`)
2. Email is pre-filled from invitation
3. Create password and confirm
4. Account is created with auth user + staff profile
5. Invitation is marked as used

### 4. Verify
- Check `auth.users` table - new user exists
- Check `staff_profiles` table - profile exists with correct user_id
- Check `invitations` table - invitation marked as `used=true`
- Login as new user - should see "My Onboarding" page

## Cleaning Up Old Invitations

If you have users who were invited under the old system (localStorage):
1. They need to be re-invited
2. Old localStorage invitations won't work
3. Admin can re-send invitation emails

## Security Features
- Unique tokens prevent reuse
- 7-day expiration
- RLS policies restrict access
- Invitations automatically marked as used

## Troubleshooting

### User can't sign up
- Check invitation token in URL
- Verify invitation not expired (7 days)
- Check invitation not already used
- Run SQL query: `SELECT * FROM invitations WHERE email = 'user@email.com'`

### Staff profile not created
- Check Supabase logs for errors
- Verify RLS policies on `staff_profiles` allow INSERT
- Check user has permission to create profiles

### Email not received
- Verify RESEND_API_KEY is set in Vercel
- Check domain is verified in Resend
- Check spam folder

