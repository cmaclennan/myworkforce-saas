import { supabase } from '../lib/supabaseClient'
import type { StaffProfile, UUID } from './types'

export async function getMyProfile(userId: UUID): Promise<StaffProfile | null> {
  const { data, error } = await supabase
    .from('staff_profiles')
    .select('id,user_id,employee_number,position,department,email,full_name,status')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data as StaffProfile | null
}
