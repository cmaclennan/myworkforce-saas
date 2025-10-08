import React, { useState } from 'react'
import { useAuthV2 } from '../app/AuthProvider'
import { useCreateTimeOffRequest, CreateTimeOffRequest } from '../entities/timeOff'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar as CalendarIcon, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function TimeOffRequestForm() {
  const { user } = useAuthV2()
  const [formData, setFormData] = useState<CreateTimeOffRequest>({
    user_id: user?.id || '',
    start_date: '',
    end_date: '',
    type: 'vacation',
    reason: ''
  })
  const [submitted, setSubmitted] = useState(false)

  const createMutation = useCreateTimeOffRequest()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return

    try {
      await createMutation.mutateAsync({
        ...formData,
        user_id: user.id
      })
      setSubmitted(true)
      setFormData({
        user_id: user.id,
        start_date: '',
        end_date: '',
        type: 'vacation',
        reason: ''
      })
      setTimeout(() => setSubmitted(false), 3000)
    } catch (error) {
      console.error('Error submitting time off request:', error)
    }
  }

  const calculateDays = () => {
    if (!formData.start_date || !formData.end_date) return 0
    const start = new Date(formData.start_date)
    const end = new Date(formData.end_date)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }

  if (submitted) {
    return (
      <Card className="bg-[#0a0a0a] border-gray-800">
        <CardContent className="p-6 text-center">
          <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Request Submitted!</h3>
          <p className="text-gray-400">
            Your time off request has been submitted and is pending approval.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-[#0a0a0a] border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <CalendarIcon className="w-5 h-5 text-[#0094da]" />
          Request Time Off
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date" className="text-gray-400">Start Date *</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="bg-black/50 border-gray-700 text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_date" className="text-gray-400">End Date *</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="bg-black/50 border-gray-700 text-white"
                required
              />
            </div>
          </div>

          {formData.start_date && formData.end_date && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/50 rounded">
              <p className="text-blue-400 text-sm">
                <strong>{calculateDays()} days</strong> requested
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="type" className="text-gray-400">Type of Time Off *</Label>
            <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
              <SelectTrigger className="bg-black/50 border-gray-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#0a0a0a] border-gray-800">
                <SelectItem value="vacation" className="text-white">Vacation</SelectItem>
                <SelectItem value="sick" className="text-white">Sick Leave</SelectItem>
                <SelectItem value="personal" className="text-white">Personal</SelectItem>
                <SelectItem value="other" className="text-white">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-gray-400">Reason (Optional)</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="bg-black/50 border-gray-700 text-white"
              placeholder="Please provide a brief reason for your time off request..."
              rows={3}
            />
          </div>

          {createMutation.error && (
            <Alert className="bg-red-500/10 border-red-500/50">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <AlertDescription className="text-red-200">
                Failed to submit request: {(createMutation.error as Error).message}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              disabled={createMutation.isPending || !formData.start_date || !formData.end_date}
              className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
            >
              {createMutation.isPending ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
