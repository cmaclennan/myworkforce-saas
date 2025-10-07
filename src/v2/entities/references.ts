import { supabase } from '../lib/supabaseClient'
import type { ReferenceDocument } from './types'

export async function listReferenceDocuments(): Promise<ReferenceDocument[]> {
  const { data, error } = await supabase
    .from('reference_documents')
    .select('id,title,description,file_url,category,is_public,visible_to_all,department_specific,created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as ReferenceDocument[]
}
