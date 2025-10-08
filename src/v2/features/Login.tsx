import { FormEvent, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Link } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      window.location.href = '/dashboard'
    } catch (err: any) {
      setError(err.message ?? 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <img src="/logo.png" alt="H2O Warehouse" className="h-12 w-auto mx-auto" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
          <h1 className="text-2xl font-bold mt-3">H2O Warehouse</h1>
          <p className="text-gray-400">Sign in to continue</p>
        </div>
        <form onSubmit={onSubmit} className="border border-gray-800 p-6 rounded-md">
          {error && <div className="text-red-400 text-sm mb-3">{error}</div>}
          <label className="block text-sm mb-2">Email</label>
          <input className="w-full mb-4 bg-transparent border border-gray-700 rounded px-3 py-2" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <label className="block text-sm mb-2">Password</label>
          <input className="w-full mb-6 bg-transparent border border-gray-700 rounded px-3 py-2" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button disabled={loading} className="w-full bg-[#0094da] hover:bg-[#0094da]/80 rounded py-2 mb-4">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
          
          <div className="text-center">
            <Link 
              to="/signup" 
              className="text-[#0094da] hover:text-[#0094da]/80 text-sm"
            >
              Need an account? Sign up
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
