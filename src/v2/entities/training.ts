import { supabase } from '../lib/supabaseClient'
import type { TrainingRecord, UUID } from './types'

export async function listMyTraining(userId: UUID): Promise<TrainingRecord[]> {
  const { data, error } = await supabase
    .from('training_records')
    .select('id,user_id,training_name,training_type,provider,completion_date,expiry_date,certificate_number,file_url,notes,created_at')
    .eq('user_id', userId)
    .order('completion_date', { ascending: false })
  if (error) throw error
  return (data ?? []) as TrainingRecord[]
}

export async function listMyTrainingRecords(userId: UUID): Promise<TrainingRecord[]> {
  return listMyTraining(userId)
}

export async function listAllTrainingRecords(): Promise<TrainingRecord[]> {
  const { data, error } = await supabase
    .from('training_records')
    .select('id,user_id,training_name,training_type,provider,completion_date,expiry_date,certificate_number,file_url,notes,created_at')
    .order('completion_date', { ascending: false })
  if (error) throw error
  return (data ?? []) as TrainingRecord[]
}
