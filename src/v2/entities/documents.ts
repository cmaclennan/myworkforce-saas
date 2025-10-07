import { supabase } from '../lib/supabaseClient'
import type { Document, UUID } from './types'

export async function listMyDocuments(userId: UUID): Promise<Document[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('id,user_id,document_name,document_type,file_url,expiry_date,notes,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Document[]
}
