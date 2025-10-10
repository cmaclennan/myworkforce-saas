import { supabase } from '../lib/supabaseClient'
import type { UUID } from './types'

export interface Invitation {
  id: UUID
  email: string
  full_name: string
  role: string
  token: UUID
  invited_by: UUID | null
  invited_at: string
  expires_at: string
  used: boolean
  used_at: string | null
  created_at: string
}

export async function createInvitation(
  email: string,
  fullName: string,
  role: string
): Promise<Invitation> {
  const { data, error } = await supabase
    .from('invitations')
    .insert({
      email: email.toLowerCase(),
      full_name: fullName,
      role: role
    })
    .select()
    .single()

  if (error) throw error
  return data as Invitation
}

export async function getInvitationByToken(token: string): Promise<Invitation | null> {
  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .eq('token', token)
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows returned
    throw error
  }
  return data as Invitation
}

export async function getInvitationByEmail(email: string): Promise<Invitation | null> {
  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .eq('email', email.toLowerCase())
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  if (error) throw error
  return data as Invitation | null
}

export async function markInvitationUsed(token: string): Promise<void> {
  const { error } = await supabase
    .from('invitations')
    .update({
      used: true,
      used_at: new Date().toISOString()
    })
    .eq('token', token)

  if (error) throw error
}

export async function listAllInvitations(): Promise<Invitation[]> {
  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as Invitation[]
}

