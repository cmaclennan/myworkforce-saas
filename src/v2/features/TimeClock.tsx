import { useAuthV2 } from '../app/AuthProvider'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listMyTimeEntries, createTimeEntry, updateTimeEntry } from '../entities/time'
import { Clock, Calendar as CalendarIcon, LogIn, LogOut as LogOutIcon } from 'lucide-react'
import { format, differenceInMinutes } from 'date-fns'
import { useState, useEffect } from 'react'
import PWAInstaller from '../components/PWAInstaller'
import MobileTimeClock from '../components/MobileTimeClock'
import { useMobile } from '../hooks/useMobile'

export default function TimeClock() {
  const { user } = useAuthV2()
  const queryClient = useQueryClient()
  const isMobile = useMobile()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['time_entries', user?.id],
    queryFn: () => listMyTimeEntries(user!.id),
  })

  const [currentTime, setCurrentTime] = useState(new Date())
  const [processing, setProcessing] = useState(false)

  const clockInMutation = useMutation({
    mutationFn: (clockIn: string) => createTimeEntry(user!.id, clockIn),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time_entries', user?.id] })
    }
  })

  const clockOutMutation = useMutation({
    mutationFn: ({ entryId, clockOut, totalHours }: { entryId: string, clockOut: string, totalHours: number }) => 
      updateTimeEntry(entryId, clockOut, totalHours),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time_entries', user?.id] })
    }
  })

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>
  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>
  if (error) return <div className="p-6 text-red-400">Failed to load time entries</div>

  const activeEntry = data?.find(e => !e.clock_out)
  const recentEntries = data?.filter(e => e.clock_out) || []

  const getActiveHours = () => {
    if (!activeEntry) return '0:00'
    const minutes = differenceInMinutes(currentTime, new Date(activeEntry.clock_in))
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}:${mins.toString().padStart(2, '0')}`
  }

  const handleClockIn = async () => {
    setProcessing(true)
    try {
      await clockInMutation.mutateAsync(new Date().toISOString())
    } catch (error) {
      console.error('Clock in failed:', error)
    }
    setProcessing(false)
  }

  const handleClockOut = async () => {
    if (!activeEntry) return
    setProcessing(true)
    try {
      const clockOutTime = new Date().toISOString()
      const clockInTime = new Date(activeEntry.clock_in)
      const totalHours = differenceInMinutes(new Date(clockOutTime), clockInTime) / 60
      
      await clockOutMutation.mutateAsync({
        entryId: activeEntry.id,
        clockOut: clockOutTime,
        totalHours: parseFloat(totalHours.toFixed(2))
      })
    } catch (error) {
      console.error('Clock out failed:', error)
    }
    setProcessing(false)
  }

  // Use mobile-optimized component for mobile devices
  if (isMobile) {
    return <MobileTimeClock />
  }

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Time Clock</h1>
          <p className="text-gray-400">Track your work hours</p>
        </div>

        <PWAInstaller />

        {/* Current Status Card */}
        <div className="bg-[#0a0a0a] border border-[#0094da]/30 rounded mb-8">
          <div className="p-8 text-center">
            <div className="mb-6">
              <Clock className="w-16 h-16 text-[#0094da] mx-auto mb-4" />
              <p className="text-5xl font-bold text-white mb-2">
                {format(currentTime, 'h:mm:ss a')}
              </p>
              <p className="text-gray-400">{format(currentTime, 'EEEE, MMMM d, yyyy')}</p>
            </div>

            {activeEntry ? (
              <div className="space-y-4">
                <span className="inline-flex items-center px-4 py-2 rounded border text-base bg-green-500/20 text-green-400 border-green-500/50">
                  Currently Clocked In
                </span>
                <p className="text-gray-400">
                  Started at {format(new Date(activeEntry.clock_in), 'h:mm a')}
                </p>
                <p className="text-3xl font-bold text-[#a6ce39]">
                  {getActiveHours()}
                </p>
                <button
                  onClick={handleClockOut}
                  disabled={processing}
                  className="bg-red-500 hover:bg-red-600 text-white px-8 py-6 text-lg rounded flex items-center gap-2 mx-auto"
                >
                  <LogOutIcon className="w-5 h-5" />
                  {processing ? 'Processing...' : 'Clock Out'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="inline-flex items-center px-4 py-2 rounded border text-base bg-gray-600/20 text-gray-400 border-gray-600/50">
                  Not Clocked In
                </span>
                <p className="text-gray-400">Ready to start your shift?</p>
                <button
                  onClick={handleClockIn}
                  disabled={processing}
                  className="bg-[#0094da] hover:bg-[#0094da]/80 text-white px-8 py-6 text-lg rounded flex items-center gap-2 mx-auto"
                >
                  <LogIn className="w-5 h-5" />
                  {processing ? 'Processing...' : 'Clock In'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recent Entries */}
        <div className="bg-[#0a0a0a] border border-gray-800 rounded">
          <div className="border-b border-gray-800 p-6">
            <h3 className="text-white font-semibold">Recent Time Entries</h3>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {recentEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-black/50 rounded-lg hover:bg-black/70 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <CalendarIcon className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-white font-medium">
                        {format(new Date(entry.clock_in), 'EEEE, MMM d, yyyy')}
                      </p>
                      <p className="text-sm text-gray-400">
                        {format(new Date(entry.clock_in), 'h:mm a')} - {format(new Date(entry.clock_out), 'h:mm a')}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded border text-sm bg-[#0094da]/20 text-[#0094da] border-[#0094da]/30">
                    {entry.total_hours?.toFixed(2)}h
                  </span>
                </div>
              ))}
              {recentEntries.length === 0 && (
                <p className="text-center text-gray-500 py-8">No time entries yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
