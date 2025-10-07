import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

type CurrentUser = {
  id: string
  email: string
  role: 'admin' | 'staff'
  profileId?: string
  full_name?: string
}

type AuthContextValue = {
  user: CurrentUser | null
  loading: boolean
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true })

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!mounted) return
        if (session?.user) {
          const u = session.user
          const role = (u.user_metadata?.role || 'staff').toLowerCase() === 'admin' ? 'admin' : 'staff'
          setUser({ id: u.id, email: u.email ?? '', role, full_name: u.user_metadata?.full_name })
        } else {
          setUser(null)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      if (session?.user) {
        const u = session.user
        const role = (u.user_metadata?.role || 'staff').toLowerCase() === 'admin' ? 'admin' : 'staff'
        setUser({ id: u.id, email: u.email ?? '', role, full_name: u.user_metadata?.full_name })
      } else {
        setUser(null)
      }
    })

    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const value = useMemo(() => ({ user, loading }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthV2() {
  return useContext(AuthContext)
}
