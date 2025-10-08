import React, { useState } from 'react'
import { useAuthV2 } from '../app/AuthProvider'
import { useMyTimeOffRequests, TimeOffRequest, getStatusColor, getTypeColor, calculateDays } from '../entities/timeOff'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar as CalendarIcon, Clock, FileText, Plus, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import TimeOffRequestForm from '../components/TimeOffRequestForm'
import TimeOffCalendar from '../components/TimeOffCalendar'
import { useDeleteTimeOffRequest } from '../entities/timeOff'

export default function TimeOff() {
  const { user } = useAuthV2()
  const { data: requests, isLoading, error } = useMyTimeOffRequests(user?.id || '')
  const [activeTab, setActiveTab] = useState('request')
  
  const deleteMutation = useDeleteTimeOffRequest()

  const handleDeleteRequest = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      try {
        await deleteMutation.mutateAsync(id)
      } catch (error) {
        console.error('Error deleting request:', error)
      }
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#0094da]" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-red-400">Error loading time off data</div>
      </div>
    )
  }

  const pendingRequests = requests?.filter(r => r.status === 'pending') || []
  const approvedRequests = requests?.filter(r => r.status === 'approved') || []
  const rejectedRequests = requests?.filter(r => r.status === 'rejected') || []

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Time Off</h1>
          <p className="text-gray-400">Request time off and view your time off history</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-gray-900">
            <TabsTrigger value="request" className="data-[state=active]:bg-[#0094da]">
              <Plus className="w-4 h-4 mr-2" />
              Request Time Off
            </TabsTrigger>
            <TabsTrigger value="requests" className="data-[state=active]:bg-[#0094da]">
              <FileText className="w-4 h-4 mr-2" />
              My Requests
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-[#0094da]">
              <CalendarIcon className="w-4 h-4 mr-2" />
              Calendar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="request" className="space-y-6">
            <TimeOffRequestForm />
          </TabsContent>

          <TabsContent value="requests" className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{pendingRequests.length}</p>
                      <p className="text-gray-400 text-sm">Pending Requests</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <CalendarIcon className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{approvedRequests.length}</p>
                      <p className="text-gray-400 text-sm">Approved Requests</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{requests?.length || 0}</p>
                      <p className="text-gray-400 text-sm">Total Requests</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Requests List */}
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">My Time Off Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {requests && requests.length > 0 ? (
                  <div className="space-y-4">
                    {requests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-800"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge className={getTypeColor(request.type)}>
                              {request.type}
                            </Badge>
                            <Badge className={getStatusColor(request.status)}>
                              {request.status}
                            </Badge>
                          </div>
                          <div className="text-white font-medium">
                            {format(new Date(request.start_date), 'MMM d')} - {format(new Date(request.end_date), 'MMM d, yyyy')}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {calculateDays(request.start_date, request.end_date)} days
                          </div>
                          {request.reason && (
                            <div className="text-gray-400 text-sm mt-1">
                              {request.reason}
                            </div>
                          )}
                          <div className="text-gray-500 text-xs mt-2">
                            Submitted {format(new Date(request.created_at), 'MMM d, yyyy')}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {request.status === 'pending' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteRequest(request.id)}
                              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-2">No time off requests yet</p>
                    <p className="text-gray-500 text-sm">
                      Submit your first request using the "Request Time Off" tab
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="calendar" className="space-y-6">
            <TimeOffCalendar />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
