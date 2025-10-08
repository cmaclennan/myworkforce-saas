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

export async function listAllDocuments(): Promise<Document[]> {
  // First, get all documents
  const { data: documents, error: documentsError } = await supabase
    .from('documents')
    .select('id,user_id,document_name,document_type,file_url,expiry_date,notes,created_at')
    .order('created_at', { ascending: false })
  
  if (documentsError) throw documentsError
  if (!documents) return []

  // Then, get all staff profiles
  const { data: staffProfiles, error: staffError } = await supabase
    .from('staff_profiles')
    .select('user_id,full_name,email')
  
  if (staffError) throw staffError

  // Join the data
  const staffMap = new Map(staffProfiles?.map(profile => [profile.user_id, profile]) || [])
  
  return documents.map(doc => ({
    ...doc,
    staff_profiles: staffMap.get(doc.user_id) || null
  })) as Document[]
}
