import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DollarSign, Download, Calendar as CalendarIcon, ChevronDown, ChevronRight, Clock } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { useAuthV2 } from "../../app/AuthProvider";
import { listAllTimeEntries, adminUpdateTimeEntry } from "../../entities/time";
import { listAllProfiles } from "../../entities/profiles";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabaseClient";

export default function PayrollReports() {
  const { user } = useAuthV2();
  const queryClient = useQueryClient();
  const [editEntry, setEditEntry] = useState<any | null>(null);
  const [editClockIn, setEditClockIn] = useState("");
  const [editClockOut, setEditClockOut] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [reportType, setReportType] = useState("this_week");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [selectedUser, setSelectedUser] = useState("all");

  // Get all time entries for admin
  const { data: timeEntries = [] } = useQuery({
    queryKey: ['time_entries', 'all'],
    queryFn: listAllTimeEntries,
    enabled: user?.role === 'admin'
  });

  // Get all profiles for admin
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles', 'all'],
    queryFn: listAllProfiles,
    enabled: user?.role === 'admin'
  });

  // Get all users for admin (using profiles data)
  const { data: users = [] } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: async () => {
      // Get profiles which contain user info
      const { data: profilesData, error } = await supabase
        .from('staff_profiles')
        .select('user_id, full_name, email');
      
      if (error) throw error;
      return profilesData.map(p => ({
        id: p.user_id,
        email: p.email || 'No email',
        full_name: p.full_name || 'Unknown'
      }));
    },
    enabled: user?.role === 'admin'
  });

  const getDateRange = () => {
    const now = new Date();
    switch (reportType) {
      case "this_week":
        return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case "last_week":
        const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return { start: startOfWeek(lastWeek, { weekStartsOn: 1 }), end: endOfWeek(lastWeek, { weekStartsOn: 1 }) };
      case "this_month":
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case "last_month":
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      case "custom":
        return { 
          start: customStartDate ? new Date(customStartDate) : startOfMonth(now), 
          end: customEndDate ? new Date(customEndDate) : endOfMonth(now) 
        };
      default:
        return { start: startOfWeek(now), end: endOfWeek(now) };
    }
  };

  const getFilteredEntries = () => {
    const { start, end } = getDateRange();
    return timeEntries.filter(entry => {
      if (!entry.clock_out) return false;
      const entryDate = new Date(entry.clock_in);
      const matchesDate = isWithinInterval(entryDate, { start, end });
      const matchesUser = selectedUser === "all" || entry.user_id === selectedUser;
      return matchesDate && matchesUser;
    });
  };

  const calculatePayrollData = () => {
    const filtered = getFilteredEntries();
    const userTotals: Record<string, { total_hours: number; entries: any[] }> = {};

    filtered.forEach(entry => {
      if (!userTotals[entry.user_id]) {
        userTotals[entry.user_id] = {
          total_hours: 0,
          entries: []
        };
      }
      userTotals[entry.user_id].total_hours += entry.total_hours || 0;
      userTotals[entry.user_id].entries.push(entry);
    });

    return Object.entries(userTotals).map(([userId, data]) => {
      const profile = profiles.find(p => p.user_id === userId);
      return {
        userId,
        userName: profile?.full_name || "Unknown",
        employeeNumber: profile?.employee_number || "N/A",
        department: profile?.department || "N/A",
        totalHours: data.total_hours,
        entries: data.entries,
        entryCount: data.entries.length
      };
    }).sort((a, b) => b.totalHours - a.totalHours);
  };

  const openEditModal = (entry: any) => {
    setEditEntry(entry);
    // Convert ISO to input datetime-local value (YYYY-MM-DDTHH:mm)
    const toLocalInput = (iso?: string | null) => iso ? new Date(iso).toISOString().slice(0,16) : "";
    setEditClockIn(toLocalInput(entry.clock_in));
    setEditClockOut(toLocalInput(entry.clock_out));
    setEditNotes(entry.notes || "");
  };

  const closeEditModal = () => {
    setEditEntry(null);
    setEditClockIn("");
    setEditClockOut("");
    setEditNotes("");
  };

  const handleSaveEdit = async () => {
    if (!editEntry) return;
    // Compute total hours if both times present
    let totalHours: number | null = null;
    if (editClockIn && editClockOut) {
      const start = new Date(editClockIn);
      const end = new Date(editClockOut);
      const ms = end.getTime() - start.getTime();
      totalHours = Math.max(0, Math.round((ms / (1000*60*60)) * 100) / 100);
    }
    await adminUpdateTimeEntry(editEntry.id, {
      clock_in: editClockIn ? new Date(editClockIn).toISOString() : undefined,
      clock_out: editClockOut ? new Date(editClockOut).toISOString() : null,
      notes: editNotes,
      total_hours: totalHours ?? undefined,
    });
    queryClient.invalidateQueries({ queryKey: ['time_entries', 'all'] });
    // Optimistic close; data will refresh on next query invalidation if needed
    closeEditModal();
  };

  const exportToCSV = () => {
    const data = calculatePayrollData();
    const { start, end } = getDateRange();
    
    const headers = ["Employee Name", "Employee #", "Department", "Total Hours", "Number of Shifts"];
    const rows = data.map(d => [
      d.userName,
      d.employeeNumber,
      d.department,
      d.totalHours.toFixed(2),
      d.entryCount
    ]);

    const csv = [
      [`Payroll Report: ${format(start, "MMM d, yyyy")} - ${format(end, "MMM d, yyyy")}`],
      [],
      headers,
      ...rows,
      [],
      [`Total Staff: ${data.length}`],
      [`Total Hours: ${data.reduce((sum, d) => sum + d.totalHours, 0).toFixed(2)}`]
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payroll-${format(start, "yyyy-MM-dd")}-to-${format(end, "yyyy-MM-dd")}.csv`;
    a.click();
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-black p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="py-16 text-center">
              <DollarSign className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Admin access required</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const payrollData = calculatePayrollData();
  const { start, end } = getDateRange();
  const totalHours = payrollData.reduce((sum, d) => sum + d.totalHours, 0);

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Payroll Reports</h1>
            <p className="text-gray-400">Generate time-based payroll summaries</p>
          </div>
          <Button 
            onClick={exportToCSV}
            className="bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        <Card className="bg-[#0a0a0a] border-gray-800 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Report Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label className="text-gray-400">Time Period</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-gray-800">
                    <SelectItem value="this_week" className="text-white">This Week</SelectItem>
                    <SelectItem value="last_week" className="text-white">Last Week</SelectItem>
                    <SelectItem value="this_month" className="text-white">This Month</SelectItem>
                    <SelectItem value="last_month" className="text-white">Last Month</SelectItem>
                    <SelectItem value="custom" className="text-white">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {reportType === "custom" && (
                <>
                  <div>
                    <Label className="text-gray-400">Start Date</Label>
                    <Input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">End Date</Label>
                    <Input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                </>
              )}

              <div className={reportType === "custom" ? "md:col-span-3" : ""}>
                <Label className="text-gray-400">Filter by Staff Member</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-gray-800">
                    <SelectItem value="all" className="text-white">All Staff</SelectItem>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id} className="text-white">
                        {user.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-[#0094da]/30 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Report Period</p>
                <p className="text-white font-semibold text-lg">
                  {format(start, "MMM d, yyyy")} - {format(end, "MMM d, yyyy")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-400 text-sm mb-1">Total Hours</p>
                <p className="text-[#a6ce39] font-bold text-2xl">{totalHours.toFixed(2)}h</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Payroll Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {payrollData.map((data) => (
                <Collapsible key={data.userId}>
                  <div className="bg-black/50 rounded-lg hover:bg-black/70 transition-colors">
                    <CollapsibleTrigger className="w-full">
                      <div className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <ChevronRight className="w-4 h-4 text-gray-400 transition-transform [[data-state=open]_&]:rotate-90" />
                          <div className="text-left">
                            <p className="text-white font-medium">{data.userName}</p>
                            <div className="flex gap-3 text-sm text-gray-400 mt-1">
                              <span>#{data.employeeNumber}</span>
                              <span>•</span>
                              <span>{data.department}</span>
                              <span>•</span>
                              <span>{data.entryCount} shift{data.entryCount !== 1 ? 's' : ''}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[#0094da] font-bold text-lg">{data.totalHours.toFixed(2)}h</p>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="px-4 pb-4 space-y-2 border-t border-gray-800 pt-3 mt-2">
                        {data.entries.map((entry: any) => (
                          <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded text-sm">
                            <div className="flex items-center gap-3">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <div>
                                <p className="text-white">
                                  {format(new Date(entry.clock_in), "MMM d, yyyy")}
                                </p>
                                <p className="text-gray-400 text-xs">
                                  {format(new Date(entry.clock_in), "h:mm a")} - {format(new Date(entry.clock_out), "h:mm a")}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <p className="text-[#a6ce39] font-semibold">{entry.total_hours?.toFixed(2)}h</p>
                              <Button
                                variant="outline"
                                className="border-gray-700 text-gray-400 hover:text-white hover:border-[#0094da] hover:bg-gray-900/60"
                                onClick={() => openEditModal(entry)}
                              >
                                Edit
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              ))}

              {payrollData.length === 0 && (
                <div className="py-16 text-center">
                  <CalendarIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No time entries for selected period</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <EditEntryModal
          open={!!editEntry}
          onClose={closeEditModal}
          clockIn={editClockIn}
          setClockIn={setEditClockIn}
          clockOut={editClockOut}
          setClockOut={setEditClockOut}
          notes={editNotes}
          setNotes={setEditNotes}
          onSave={handleSaveEdit}
        />
      </div>
    </div>
  );
}

// Simple inline modal (dialog) for editing time entries
function EditEntryModal({
  open,
  onClose,
  clockIn,
  setClockIn,
  clockOut,
  setClockOut,
  notes,
  setNotes,
  onSave
}: any) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-gray-800 rounded p-6">
        <h3 className="text-white font-semibold mb-4">Edit Time Entry</h3>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-400">Clock In</Label>
            <Input type="datetime-local" value={clockIn} onChange={(e) => setClockIn(e.target.value)} className="bg-black/50 border-gray-700 text-white mt-1" />
          </div>
          <div>
            <Label className="text-gray-400">Clock Out</Label>
            <Input type="datetime-local" value={clockOut} onChange={(e) => setClockOut(e.target.value)} className="bg-black/50 border-gray-700 text-white mt-1" />
          </div>
          <div>
            <Label className="text-gray-400">Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes" className="bg-black/50 border-gray-700 text-white mt-1" />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" className="border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 hover:bg-gray-900/60" onClick={onClose}>Cancel</Button>
          <Button className="bg-[#0094da] hover:bg-[#0094da]/80" onClick={onSave}>Save Changes</Button>
        </div>
      </div>
    </div>
  )
}