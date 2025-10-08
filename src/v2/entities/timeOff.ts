import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'

export interface TimeOffRequest {
  id: string
  user_id: string
  start_date: string
  end_date: string
  type: 'vacation' | 'sick' | 'personal' | 'other'
  reason?: string
  status: 'pending' | 'approved' | 'rejected'
  approved_by?: string
  approved_at?: string
  created_at: string
  updated_at: string
  staff_profiles?: {
    full_name: string | null
    email: string | null
  } | null
}

export interface CreateTimeOffRequest {
  user_id: string
  start_date: string
  end_date: string
  type: 'vacation' | 'sick' | 'personal' | 'other'
  reason?: string
}

export interface UpdateTimeOffRequest {
  id: string
  status: 'approved' | 'rejected'
  approved_by: string
}

// Get user's own time off requests
export function useMyTimeOffRequests(userId: string) {
  return useQuery({
    enabled: !!userId,
    queryKey: ['time_off_requests', 'my', userId],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('time_off_requests')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (error) {
          // If table doesn't exist yet, return empty array
          if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
            return [] as TimeOffRequest[]
          }
          throw error
        }
        return data as TimeOffRequest[]
      } catch (error) {
        // Fallback for any other errors
        console.warn('Time off requests table not available:', error)
        return [] as TimeOffRequest[]
      }
    }
  })
}

// Get all time off requests (admin only)
export function useAllTimeOffRequests() {
  return useQuery({
    queryKey: ['time_off_requests', 'all'],
    queryFn: async () => {
      try {
        // First get all time off requests
        const { data: requests, error: requestsError } = await supabase
          .from('time_off_requests')
          .select('*')
          .order('created_at', { ascending: false })

        if (requestsError) {
          // If table doesn't exist yet, return empty array
          if (requestsError.code === 'PGRST116' || requestsError.message.includes('does not exist')) {
            return [] as TimeOffRequest[]
          }
          throw requestsError
        }

        // Then get staff profiles
        const { data: profiles, error: profilesError } = await supabase
          .from('staff_profiles')
          .select('user_id, full_name, email')

        if (profilesError) throw profilesError

        // Join the data
        const requestsWithProfiles = requests.map(request => ({
          ...request,
          staff_profiles: profiles.find(profile => profile.user_id === request.user_id) || null
        }))

        return requestsWithProfiles as TimeOffRequest[]
      } catch (error) {
        // Fallback for any other errors
        console.warn('Time off requests table not available:', error)
        return [] as TimeOffRequest[]
      }
    }
  })
}

// Get approved time off for calendar view
export function useApprovedTimeOff() {
  return useQuery({
    queryKey: ['time_off_requests', 'approved'],
    queryFn: async () => {
      try {
        // First get all approved time off requests
        const { data: requests, error: requestsError } = await supabase
          .from('time_off_requests')
          .select('*')
          .eq('status', 'approved')
          .order('start_date', { ascending: true })

        if (requestsError) {
          // If table doesn't exist yet, return empty array
          if (requestsError.code === 'PGRST116' || requestsError.message.includes('does not exist')) {
            return [] as TimeOffRequest[]
          }
          throw requestsError
        }

        // Then get staff profiles
        const { data: profiles, error: profilesError } = await supabase
          .from('staff_profiles')
          .select('user_id, full_name, email')

        if (profilesError) throw profilesError

        // Join the data
        const requestsWithProfiles = requests.map(request => ({
          ...request,
          staff_profiles: profiles.find(profile => profile.user_id === request.user_id) || null
        }))

        return requestsWithProfiles as TimeOffRequest[]
      } catch (error) {
        // Fallback for any other errors
        console.warn('Time off requests table not available:', error)
        return [] as TimeOffRequest[]
      }
    }
  })
}

// Create time off request
export function useCreateTimeOffRequest() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateTimeOffRequest) => {
      try {
        const { data: result, error } = await supabase
          .from('time_off_requests')
          .insert([data])
          .select()
          .single()

        if (error) {
          if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
            throw new Error('Time off requests feature is not available yet. Please contact your administrator.')
          }
          throw error
        }
        return result as TimeOffRequest
      } catch (error) {
        throw error
      }
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['time_off_requests', 'my', data.user_id] })
      queryClient.invalidateQueries({ queryKey: ['time_off_requests', 'all'] })
      queryClient.invalidateQueries({ queryKey: ['time_off_requests', 'approved'] })
    }
  })
}

// Update time off request (approve/reject)
export function useUpdateTimeOffRequest() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateTimeOffRequest) => {
      const { data: result, error } = await supabase
        .from('time_off_requests')
        .update({
          status: data.status,
          approved_by: data.approved_by,
          approved_at: new Date().toISOString()
        })
        .eq('id', data.id)
        .select()
        .single()

      if (error) throw error
      return result as TimeOffRequest
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['time_off_requests', 'my', data.user_id] })
      queryClient.invalidateQueries({ queryKey: ['time_off_requests', 'all'] })
      queryClient.invalidateQueries({ queryKey: ['time_off_requests', 'approved'] })
    }
  })
}

// Delete time off request
export function useDeleteTimeOffRequest() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('time_off_requests')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      // Invalidate all time off queries
      queryClient.invalidateQueries({ queryKey: ['time_off_requests'] })
    }
  })
}

// Helper function to calculate days between dates
export function calculateDays(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = Math.abs(end.getTime() - start.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1 // +1 to include both start and end dates
  return diffDays
}

// Helper function to get status color
export function getStatusColor(status: string): string {
  switch (status) {
    case 'approved': return 'bg-green-500/20 text-green-400 border-green-500/50'
    case 'rejected': return 'bg-red-500/20 text-red-400 border-red-500/50'
    case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/50'
  }
}

// Helper function to get type color
export function getTypeColor(type: string): string {
  switch (type) {
    case 'vacation': return 'bg-blue-500/20 text-blue-400 border-blue-500/50'
    case 'sick': return 'bg-red-500/20 text-red-400 border-red-500/50'
    case 'personal': return 'bg-purple-500/20 text-purple-400 border-purple-500/50'
    case 'other': return 'bg-gray-500/20 text-gray-400 border-gray-500/50'
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/50'
  }
}
