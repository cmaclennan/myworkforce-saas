import { FormEvent, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Link, useSearchParams } from 'react-router-dom'
import { getInvitationByToken, markInvitationUsed } from '../entities/invitations'

export default function Signup() {
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [invitationToken, setInvitationToken] = useState<string | null>(null)
  const [invitationLoading, setInvitationLoading] = useState(true)

  // Load invitation from URL token
  useEffect(() => {
    const loadInvitation = async () => {
      const token = searchParams.get('token')
      
      if (!token) {
        setError('No invitation token found. Please use the invitation link from your email.')
        setInvitationLoading(false)
        return
      }

      try {
        const invitation = await getInvitationByToken(token)
        
        if (!invitation) {
          setError('This invitation is invalid, expired, or has already been used.')
          setInvitationLoading(false)
          return
        }

        // Pre-fill email from invitation
        setEmail(invitation.email)
        setInvitationToken(token)
        setInvitationLoading(false)
      } catch (err) {
        console.error('Error loading invitation:', err)
        setError('Failed to load invitation. Please try again or contact your administrator.')
        setInvitationLoading(false)
      }
    }

    loadInvitation()
  }, [searchParams])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate password strength
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    if (!invitationToken) {
      setError('No valid invitation found. Please use the invitation link from your email.')
      setLoading(false)
      return
    }

    try {
      // Get invitation details again to ensure it's still valid
      const invitation = await getInvitationByToken(invitationToken)

      if (!invitation) {
        setError('This invitation is no longer valid. Please contact your administrator.')
        setLoading(false)
        return
      }

      // Create the user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: invitation.email,
        password,
        options: {
          data: {
            full_name: invitation.full_name,
            role: invitation.role
          }
        }
      })

      if (authError) {
        throw authError
      }

      if (authData.user) {
        // Create the staff profile with the actual user ID
        // Note: department will be set by admin later in Staff Management
        const { error: profileError } = await supabase
          .from('staff_profiles')
          .insert({
            user_id: authData.user.id,
            full_name: invitation.full_name,
            email: invitation.email,
            status: 'Active',
            position: invitation.role === 'admin' ? 'Administrator' : 'Staff Member',
            employee_number: `EMP-${Date.now()}`
          })

        if (profileError) {
          console.error('Error creating staff profile:', profileError)
          throw new Error('Failed to create staff profile: ' + profileError.message)
        }

        // Mark invitation as used via serverless function to avoid RLS edge cases
        try {
          const resp = await fetch('/api/mark-invitation-used', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: invitationToken })
          })
          if (!resp.ok) {
            const j = await resp.json().catch(() => ({}))
            throw new Error(j.error || 'Failed to mark invitation used')
          }
        } catch (e) {
          console.error('Failed to mark invitation used:', e)
          // Non-fatal: account is created and profile inserted; proceed
        }

        setSuccess(true)
      }
    } catch (err: any) {
      setError(err.message ?? 'Sign up failed')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="text-center">
            <img src="/logo.png" alt="H2O Warehouse" className="h-12 w-auto mx-auto" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
            <h1 className="text-2xl font-bold mt-3 mb-4">Account Created!</h1>
            <div className="border border-green-800 bg-green-900/20 p-4 rounded-md mb-4">
              <p className="text-green-400 mb-2">Your account has been created successfully.</p>
              <p className="text-sm text-gray-400">
                Please check your email and click the confirmation link to activate your account.
              </p>
            </div>
            <Link 
              to="/login" 
              className="text-[#0094da] hover:text-[#0094da]/80 text-sm"
            >
              Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (invitationLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <img src="/logo.png" alt="H2O Warehouse" className="h-12 w-auto mx-auto" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
          <h1 className="text-2xl font-bold mt-3">H2O Warehouse</h1>
          <p className="text-gray-400">Create your account</p>
        </div>
        <form onSubmit={onSubmit} className="border border-gray-800 p-6 rounded-md">
          {error && <div className="text-red-400 text-sm mb-3 p-3 bg-red-900/20 border border-red-800 rounded">{error}</div>}
          
          {invitationToken && (
            <div className="mb-4 p-3 bg-green-900/20 border border-green-800 rounded">
              <p className="text-green-400 text-sm">
                ✓ Valid invitation found. Please create your password to complete your account setup.
              </p>
            </div>
          )}

          <label className="block text-sm mb-2">Email</label>
          <input 
            className="w-full mb-4 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-gray-400" 
            type="email" 
            value={email} 
            readOnly
            disabled
            placeholder="your.email@company.com"
          />
          
          <label className="block text-sm mb-2">Password</label>
          <input 
            className="w-full mb-4 bg-transparent border border-gray-700 rounded px-3 py-2" 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required 
            placeholder="At least 6 characters"
          />
          
          <label className="block text-sm mb-2">Confirm Password</label>
          <input 
            className="w-full mb-6 bg-transparent border border-gray-700 rounded px-3 py-2" 
            type="password" 
            value={confirmPassword} 
            onChange={e => setConfirmPassword(e.target.value)} 
            required 
            placeholder="Confirm your password"
          />
          
          <button 
            disabled={loading || !invitationToken} 
            className="w-full bg-[#0094da] hover:bg-[#0094da]/80 disabled:bg-gray-600 disabled:cursor-not-allowed rounded py-2 mb-4"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
          
          <div className="text-center">
            <Link 
              to="/login" 
              className="text-[#0094da] hover:text-[#0094da]/80 text-sm"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
