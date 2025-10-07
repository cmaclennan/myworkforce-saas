import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// Simple fetch wrapper with timeout + small retry for GET
async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit & { timeoutMs?: number, retry?: number }): Promise<Response> {
  const timeoutMs = init?.timeoutMs ?? 5000
  const retry = init?.retry ?? 1

  let lastError: unknown
  for (let attempt = 0; attempt <= retry; attempt++) {
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(input, { ...init, signal: controller.signal })
      clearTimeout(id)
      if (!res.ok) return res
      return res
    } catch (e) {
      clearTimeout(id)
      lastError = e
      if (attempt === retry) throw e
      await new Promise(r => setTimeout(r, 250 * (attempt + 1)))
    }
  }
  throw lastError as Error
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: { fetch: fetchWithTimeout as unknown as typeof fetch },
  auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
})
