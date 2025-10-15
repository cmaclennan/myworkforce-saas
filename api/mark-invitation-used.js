export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { token } = req.body || {}
    if (!token) return res.status(400).json({ error: 'Missing token' })

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
    if (!serviceKey || !supabaseUrl) {
      return res.status(500).json({ error: 'Server not configured' })
    }

    const { createClient } = await import('@supabase/supabase-js')
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })

    // Validate invitation
    const { data: invitation, error: selError } = await admin
      .from('invitations')
      .select('*')
      .eq('token', token)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .single()
    if (selError) return res.status(400).json({ error: selError.message })
    if (!invitation) return res.status(404).json({ error: 'Invitation not found or already used' })

    // Mark used
    const { error: updError } = await admin
      .from('invitations')
      .update({ used: true, used_at: new Date().toISOString() })
      .eq('token', token)
    if (updError) return res.status(400).json({ error: updError.message })

    return res.status(200).json({ success: true })
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Unexpected error' })
  }
}


