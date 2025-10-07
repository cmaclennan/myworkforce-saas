import { FormEvent, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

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
      window.location.href = '/'
    } catch (err: any) {
      setError(err.message ?? 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm border border-gray-800 p-6 rounded-md">
        <h1 className="text-xl font-semibold mb-4">Sign in</h1>
        {error && <div className="text-red-400 text-sm mb-3">{error}</div>}
        <label className="block text-sm mb-2">Email</label>
        <input className="w-full mb-4 bg-transparent border border-gray-700 rounded px-3 py-2" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <label className="block text-sm mb-2">Password</label>
        <input className="w-full mb-6 bg-transparent border border-gray-700 rounded px-3 py-2" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button disabled={loading} className="w-full bg-sky-600 hover:bg-sky-700 rounded py-2">
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
