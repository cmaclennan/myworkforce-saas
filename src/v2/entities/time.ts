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

export async function createTimeEntry(userId: UUID, clockIn: string): Promise<TimeEntry> {
  const { data, error } = await supabase
    .from('time_entries')
    .insert({ user_id: userId, clock_in: clockIn })
    .select()
    .single()
  if (error) throw error
  return data as TimeEntry
}

export async function updateTimeEntry(entryId: UUID, clockOut: string, totalHours: number): Promise<TimeEntry> {
  const { data, error } = await supabase
    .from('time_entries')
    .update({ clock_out: clockOut, total_hours: totalHours })
    .eq('id', entryId)
    .select()
    .single()
  if (error) throw error
  return data as TimeEntry
}

export async function listAllTimeEntries(): Promise<TimeEntry[]> {
  const { data, error } = await supabase
    .from('time_entries')
    .select('id,user_id,clock_in,clock_out,total_hours,notes,created_at')
    .order('clock_in', { ascending: false })
  if (error) throw error
  return (data ?? []) as TimeEntry[]
}

export async function adminUpdateTimeEntry(
  entryId: UUID,
  updates: Partial<Pick<TimeEntry, 'clock_in' | 'clock_out' | 'notes' | 'total_hours'>>
): Promise<TimeEntry> {
  const { data, error } = await supabase
    .from('time_entries')
    .update(updates)
    .eq('id', entryId)
    .select()
    .single()
  if (error) throw error
  return data as TimeEntry
}
