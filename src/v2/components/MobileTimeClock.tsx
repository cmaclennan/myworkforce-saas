import React, { useState, useEffect } from 'react'
import { useAuthV2 } from '../app/AuthProvider'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listMyTimeEntries, createTimeEntry, updateTimeEntry } from '../entities/time'
import { Clock, LogIn, LogOut as LogOutIcon, History } from 'lucide-react'
import { format, differenceInMinutes } from 'date-fns'
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function MobileTimeClock() {
  const { user } = useAuthV2()
  const queryClient = useQueryClient()
  const { data, isLoading, error } = useQuery({
    enabled: !!user?.id,
    queryKey: ['time_entries', user?.id],
    queryFn: () => listMyTimeEntries(user!.id),
  })

  const [currentTime, setCurrentTime] = useState(new Date())
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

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
    setProcessing(true)
    try {
      const todayEntries = data?.filter(entry => 
        format(new Date(entry.clock_in), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
      ) || []

      const activeEntry = todayEntries.find(entry => !entry.clock_out)
      if (!activeEntry) return

      const clockOutTime = new Date().toISOString()
      const totalMinutes = differenceInMinutes(new Date(clockOutTime), new Date(activeEntry.clock_in))
      const totalHours = totalMinutes / 60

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

  const todayEntries = data?.filter(entry => 
    format(new Date(entry.clock_in), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
  ) || []

  const activeEntry = todayEntries.find(entry => !entry.clock_out)
  const isClockedIn = !!activeEntry

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
  </div>

  if (error) return <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="text-red-400">Error loading time entries</div>
  </div>

  return (
    <div className="min-h-screen bg-black p-4">
      <div className="max-w-sm mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Time Clock</h1>
          <div className="text-4xl font-mono text-[#0094da] mb-2">
            {format(currentTime, 'HH:mm:ss')}
          </div>
          <div className="text-gray-400">
            {format(currentTime, 'EEEE, MMMM d, yyyy')}
          </div>
          {window.matchMedia('(display-mode: standalone)').matches && (
            <div className="mt-2">
              <a 
                href="/references" 
                className="text-[#0094da] text-sm hover:text-[#0094da]/80"
              >
                📚 Reference Library
              </a>
            </div>
          )}
        </div>

        {/* Status Card */}
        <Card className="bg-[#0a0a0a] border-gray-800 mb-6">
          <CardContent className="p-6 text-center">
            <div className="mb-4">
              <div className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${
                isClockedIn ? 'bg-green-500/20' : 'bg-gray-500/20'
              }`}>
                <Clock className={`w-8 h-8 ${
                  isClockedIn ? 'text-green-400' : 'text-gray-400'
                }`} />
              </div>
              <div className="text-white font-semibold text-lg">
                {isClockedIn ? 'Clocked In' : 'Clocked Out'}
              </div>
              {isClockedIn && activeEntry && (
                <div className="text-gray-400 text-sm mt-1">
                  Since {format(new Date(activeEntry.clock_in), 'HH:mm')}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Clock In/Out Button */}
        <div className="mb-6">
          {isClockedIn ? (
            <Button
              onClick={handleClockOut}
              disabled={processing}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold"
            >
              <LogOutIcon className="w-5 h-5 mr-2" />
              {processing ? 'Clocking Out...' : 'Clock Out'}
            </Button>
          ) : (
            <Button
              onClick={handleClockIn}
              disabled={processing}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold"
            >
              <LogIn className="w-5 h-5 mr-2" />
              {processing ? 'Clocking In...' : 'Clock In'}
            </Button>
          )}
        </div>

        {/* Today's Entries */}
        {todayEntries.length > 0 && (
          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-gray-400" />
                <h3 className="text-white font-semibold">Today's Entries</h3>
              </div>
              <div className="space-y-3">
                {todayEntries.map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-900/50 rounded">
                    <div>
                      <div className="text-white text-sm">
                        {format(new Date(entry.clock_in), 'HH:mm')} - {
                          entry.clock_out ? format(new Date(entry.clock_out), 'HH:mm') : 'Active'
                        }
                      </div>
                      {entry.clock_out && (
                        <div className="text-gray-400 text-xs">
                          {entry.total_hours?.toFixed(2) || '0.00'} hours
                        </div>
                      )}
                    </div>
                    <div className={`w-2 h-2 rounded-full ${
                      entry.clock_out ? 'bg-gray-500' : 'bg-green-400'
                    }`} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
