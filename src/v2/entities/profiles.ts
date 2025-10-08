import { supabase } from '../lib/supabaseClient'
import type { StaffProfile, UUID } from './types'

export async function getMyProfile(userId: UUID): Promise<StaffProfile | null> {
  const { data, error } = await supabase
    .from('staff_profiles')
    .select('id,user_id,employee_number,position,department,email,full_name,phone,address,start_date,emergency_contact_name,emergency_contact_phone,bank_account_name,bank_bsb,bank_account_number,status')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data as StaffProfile | null
}

export async function listAllProfiles(): Promise<StaffProfile[]> {
  const { data, error } = await supabase
    .from('staff_profiles')
    .select('id,user_id,employee_number,position,department,email,full_name,phone,address,start_date,emergency_contact_name,emergency_contact_phone,bank_account_name,bank_bsb,bank_account_number,status')
    .order('full_name', { ascending: true })
  if (error) throw error
  return (data ?? []) as StaffProfile[]
}
