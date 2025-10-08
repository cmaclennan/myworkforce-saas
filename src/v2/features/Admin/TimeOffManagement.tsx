import React, { useState } from 'react'
import { useAuthV2 } from '../../app/AuthProvider'
import { useAllTimeOffRequests, useUpdateTimeOffRequest, TimeOffRequest, getStatusColor, getTypeColor, calculateDays } from '../../entities/timeOff'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Calendar as CalendarIcon, CheckCircle, XCircle, Clock, Search, Users } from 'lucide-react'
import { format } from 'date-fns'
import TimeOffCalendar from '../../components/TimeOffCalendar'

export default function TimeOffManagement() {
  const { user } = useAuthV2()
  const { data: requests, isLoading, error } = useAllTimeOffRequests()
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  
  const updateMutation = useUpdateTimeOffRequest()

  const handleApprove = async (requestId: string) => {
    if (!user?.id) return
    try {
      await updateMutation.mutateAsync({
        id: requestId,
        status: 'approved',
        approved_by: user.id
      })
    } catch (error) {
      console.error('Error approving request:', error)
    }
  }

  const handleReject = async (requestId: string) => {
    if (!user?.id) return
    try {
      await updateMutation.mutateAsync({
        id: requestId,
        status: 'rejected',
        approved_by: user.id
      })
    } catch (error) {
      console.error('Error rejecting request:', error)
    }
  }

  // Filter requests
  const filteredRequests = requests?.filter(request => {
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    const matchesSearch = searchTerm === '' || 
      request.staff_profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.staff_profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  }) || []

  const pendingRequests = requests?.filter(r => r.status === 'pending') || []
  const approvedRequests = requests?.filter(r => r.status === 'approved') || []
  const rejectedRequests = requests?.filter(r => r.status === 'rejected') || []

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

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Time Off Management</h1>
          <p className="text-gray-400">Manage staff time off requests and view time off calendar</p>
        </div>

        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-gray-900">
            <TabsTrigger value="requests" className="data-[state=active]:bg-[#0094da]">
              <Clock className="w-4 h-4 mr-2" />
              Manage Requests
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-[#0094da]">
              <CalendarIcon className="w-4 h-4 mr-2" />
              Calendar Overview
            </TabsTrigger>
          </TabsList>

          <TabsContent value="requests" className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{pendingRequests.length}</p>
                      <p className="text-gray-400 text-sm">Pending</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{approvedRequests.length}</p>
                      <p className="text-gray-400 text-sm">Approved</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                      <XCircle className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{rejectedRequests.length}</p>
                      <p className="text-gray-400 text-sm">Rejected</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0a0a0a] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">{requests?.length || 0}</p>
                      <p className="text-gray-400 text-sm">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-black/50 border-gray-700 text-white"
                      />
                    </div>
                  </div>
                  <div className="w-full md:w-48">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="bg-black/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0a0a0a] border-gray-800">
                        <SelectItem value="all" className="text-white">All Status</SelectItem>
                        <SelectItem value="pending" className="text-white">Pending</SelectItem>
                        <SelectItem value="approved" className="text-white">Approved</SelectItem>
                        <SelectItem value="rejected" className="text-white">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Requests List */}
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Time Off Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredRequests.length > 0 ? (
                  <div className="space-y-4">
                    {filteredRequests.map((request) => (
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
                            {request.staff_profiles?.full_name || 'Unknown User'}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {request.staff_profiles?.email}
                          </div>
                          <div className="text-white text-sm mt-1">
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
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleApprove(request.id)}
                                disabled={updateMutation.isPending}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReject(request.id)}
                                disabled={updateMutation.isPending}
                                className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          {request.status !== 'pending' && (
                            <div className="text-gray-500 text-sm">
                              {request.status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                              {request.approved_at && format(new Date(request.approved_at), 'MMM d, yyyy')}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-2">No time off requests found</p>
                    <p className="text-gray-500 text-sm">
                      {searchTerm || statusFilter !== 'all' 
                        ? 'Try adjusting your search or filter criteria'
                        : 'No requests have been submitted yet'
                      }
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
