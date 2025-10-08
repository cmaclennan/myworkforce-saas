import React, { useState } from 'react'
import { useApprovedTimeOff, TimeOffRequest, getTypeColor } from '../entities/timeOff'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns'

export default function TimeOffCalendar() {
  const { data: timeOffData, isLoading, error } = useApprovedTimeOff()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedUser, setSelectedUser] = useState<string>('all')

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Get unique users for filter
  const users = timeOffData ? [...new Set(timeOffData.map(request => request.staff_profiles?.full_name).filter(Boolean))] : []

  // Filter time off data
  const filteredData = timeOffData?.filter(request => {
    if (selectedUser === 'all') return true
    return request.staff_profiles?.full_name === selectedUser
  }) || []

  // Get time off for a specific date
  const getTimeOffForDate = (date: Date) => {
    return filteredData.filter(request => {
      const startDate = new Date(request.start_date)
      const endDate = new Date(request.end_date)
      return date >= startDate && date <= endDate
    })
  }

  // Check if date has time off
  const hasTimeOff = (date: Date) => {
    return getTimeOffForDate(date).length > 0
  }

  // Get time off type for date (prioritize vacation, then sick, then others)
  const getTimeOffType = (date: Date) => {
    const timeOff = getTimeOffForDate(date)
    if (timeOff.length === 0) return null
    
    // Prioritize types
    const vacation = timeOff.find(t => t.type === 'vacation')
    if (vacation) return vacation.type
    
    const sick = timeOff.find(t => t.type === 'sick')
    if (sick) return sick.type
    
    return timeOff[0].type
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1))
  }

  if (isLoading) {
    return (
      <Card className="bg-[#0a0a0a] border-gray-800">
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#0094da] mx-auto" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-[#0a0a0a] border-gray-800">
        <CardContent className="p-6 text-center">
          <p className="text-red-400">Error loading calendar data</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-[#0a0a0a] border-gray-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white">
            <CalendarIcon className="w-5 h-5 text-[#0094da]" />
            Time Off Calendar
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger className="w-40 bg-black/50 border-gray-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#0a0a0a] border-gray-800">
                <SelectItem value="all" className="text-white">All Staff</SelectItem>
                {users.map(user => (
                  <SelectItem key={user} value={user} className="text-white">
                    {user}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth('prev')}
            className="border-gray-700 text-gray-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h2 className="text-xl font-semibold text-white">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth('next')}
            className="border-gray-700 text-gray-400 hover:text-white"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 mb-4">
          {/* Day headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-400">
              {day}
            </div>
          ))}
          
          {/* Calendar days */}
          {daysInMonth.map(day => {
            const timeOffType = getTimeOffType(day)
            const isToday = isSameDay(day, new Date())
            const isCurrentMonth = isSameMonth(day, currentDate)
            
            return (
              <div
                key={day.toISOString()}
                className={`
                  p-2 min-h-[40px] border border-gray-800 rounded text-sm
                  ${isCurrentMonth ? 'text-white' : 'text-gray-600'}
                  ${isToday ? 'bg-[#0094da]/20 border-[#0094da]/50' : ''}
                  ${timeOffType ? `${getTypeColor(timeOffType)} border-current` : ''}
                `}
              >
                <div className="font-medium">
                  {format(day, 'd')}
                </div>
                {timeOffType && (
                  <div className="text-xs mt-1 opacity-75">
                    {timeOffType}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500/20 border border-blue-500/50 rounded"></div>
            <span className="text-gray-400">Vacation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500/20 border border-red-500/50 rounded"></div>
            <span className="text-gray-400">Sick Leave</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500/20 border border-purple-500/50 rounded"></div>
            <span className="text-gray-400">Personal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-500/20 border border-gray-500/50 rounded"></div>
            <span className="text-gray-400">Other</span>
          </div>
        </div>

        {/* Time Off Summary */}
        {filteredData.length > 0 && (
          <div className="mt-6 p-4 bg-gray-900/50 rounded">
            <h3 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Time Off This Month
            </h3>
            <div className="space-y-2">
              {filteredData
                .filter(request => {
                  const startDate = new Date(request.start_date)
                  const endDate = new Date(request.end_date)
                  return (startDate >= monthStart && startDate <= monthEnd) || 
                         (endDate >= monthStart && endDate <= monthEnd) ||
                         (startDate <= monthStart && endDate >= monthEnd)
                })
                .map(request => (
                  <div key={request.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getTypeColor(request.type).split(' ')[0]}`}></div>
                      <span className="text-white">{request.staff_profiles?.full_name}</span>
                    </div>
                    <div className="text-gray-400">
                      {format(new Date(request.start_date), 'MMM d')} - {format(new Date(request.end_date), 'MMM d')}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
