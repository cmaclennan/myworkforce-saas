import { supabase } from '../lib/supabaseClient'
import type { TimeEntry, UUID } from './types'

export async function listMyTimeEntries(userId: UUID): Promise<TimeEntry[]> {
  const { data, error } = await supabase
    .from('time_entries')
    .select('id,user_id,clock_in,clock_out,total_hours,notes,created_at')
    .eq('user_id', userId)
    .order('clock_in', { ascending: false })
  if (error) throw error
  return (data ?? []) as TimeEntry[]
}
