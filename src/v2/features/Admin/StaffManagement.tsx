import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Users, Search, UserPlus, Mail, Phone, Calendar as CalendarIcon, UserMinus, UserCheck, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useAuthV2 } from "../../app/AuthProvider";
import { listAllProfiles } from "../../entities/profiles";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import InviteUserDialog from "../../components/InviteUserDialog";

const departmentColors: Record<string, string> = {
  "Pool Services": "bg-blue-500/20 text-blue-400 border-blue-500/50",
  "LPG Delivery": "bg-orange-500/20 text-orange-400 border-orange-500/50",
  "Administration": "bg-purple-500/20 text-purple-400 border-purple-500/50",
  "Management": "bg-green-500/20 text-green-400 border-green-500/50",
};

const statusColors: Record<string, string> = {
  "Active": "bg-green-500/20 text-green-400 border-green-500/50",
  "On Leave": "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
  "Inactive": "bg-gray-500/20 text-gray-400 border-gray-500/50",
};

export default function StaffManagement() {
  const { user } = useAuthV2();
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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
        full_name: p.full_name || 'Unknown',
        role: 'staff' // Default role, would need to be stored in profiles if needed
      }));
    },
    enabled: user?.role === 'admin'
  });

  const getProfileForUser = (userId: string) => {
    return profiles.find(p => p.user_id === userId);
  };

  const updateStatusMutation = useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: string }) => {
      const { error } = await supabase
        .from('staff_profiles')
        .update({ status })
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles', 'all'] });
    }
  });

  const deleteProfileMutation = useMutation({
    mutationFn: async ({ userId }: { userId: string }) => {
      const { error } = await supabase
        .from('staff_profiles')
        .delete()
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'all'] });
    }
  });

  const handleDeactivate = async (userId: string) => {
    if (!confirm('Deactivate this staff member? They will appear as Inactive.')) return;
    await updateStatusMutation.mutateAsync({ userId, status: 'Inactive' });
  };

  const handleReactivate = async (userId: string) => {
    await updateStatusMutation.mutateAsync({ userId, status: 'Active' });
  };

  const handleDeleteProfile = async (userId: string) => {
    if (!confirm('Permanently delete this staff profile? This cannot be undone.')) return;
    await deleteProfileMutation.mutateAsync({ userId });
  };

  const filteredStaff = users.filter(member => {
    if (!searchTerm) return true;
    const profile = getProfileForUser(member.id);
    return (
      member.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile?.employee_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile?.position?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleViewProfile = (userId: string) => {
    navigate(`/admin/staff-onboarding?user_id=${userId}`);
  };

  const handleInviteSent = () => {
    // Refresh the user and profile lists after inviting someone
    queryClient.invalidateQueries({ queryKey: ['users', 'all'] });
    queryClient.invalidateQueries({ queryKey: ['profiles', 'all'] });
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-black p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="py-16 text-center">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Admin access required</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Staff Management</h1>
            <p className="text-gray-400">Manage employee information and profiles</p>
          </div>
          <InviteUserDialog onInviteSent={handleInviteSent} />
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search staff by name, email, or employee number..."
              className="bg-[#0a0a0a] border-gray-800 text-white pl-10"
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredStaff.map((member) => {
            const profile = getProfileForUser(member.id);
            return (
              <Card
                key={member.id}
                className="bg-[#0a0a0a] border-gray-800 hover:border-[#0094da]/50 transition-all duration-300"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-14 h-14 bg-[#0094da] rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-lg">
                          {member.full_name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-white font-semibold text-lg">{member.full_name}</h3>
                          {member.role === "admin" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-[#a6ce39]/20 text-[#a6ce39] border-[#a6ce39]/30">
                              Admin
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {profile?.position && (
                            <p className="text-gray-400 text-sm">{profile.position}</p>
                          )}
                          {profile?.employee_number && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded border text-xs bg-gray-800/50 text-gray-400 border-gray-700">
                              #{profile.employee_number}
                            </span>
                          )}
                          {profile?.department && (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${departmentColors[profile.department]}`}>
                              {profile.department}
                            </span>
                          )}
                          {profile?.status && (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${statusColors[profile.status]}`}>
                              {profile.status}
                            </span>
                          )}
                        </div>
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-gray-400">
                            <Mail className="w-4 h-4" />
                            <span>{member.email}</span>
                          </div>
                          {profile?.phone && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <Phone className="w-4 h-4" />
                              <span>{profile.phone}</span>
                            </div>
                          )}
                          {profile?.start_date && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <CalendarIcon className="w-4 h-4" />
                              <span>Started {format(new Date(profile.start_date), "MMM d, yyyy")}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {profile?.status === 'Active' ? (
                        <Button
                          variant="outline"
                          className="border-gray-700 text-gray-400 hover:text-white hover:border-yellow-500 hover:bg-gray-900/60"
                          onClick={() => handleDeactivate(member.id)}
                          disabled={updateStatusMutation.isPending}
                          title="Deactivate"
                        >
                          <UserMinus className="w-4 h-4 mr-2" /> Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          className="border-gray-700 text-gray-400 hover:text-white hover:border-green-500 hover:bg-gray-900/60"
                          onClick={() => handleReactivate(member.id)}
                          disabled={updateStatusMutation.isPending}
                          title="Reactivate"
                        >
                          <UserCheck className="w-4 h-4 mr-2" /> Reactivate
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        className="border-gray-700 text-gray-400 hover:text-white hover:border-[#0094da] hover:bg-gray-900/60"
                        onClick={() => handleViewProfile(member.id)}
                        title="View Profile"
                      >
                        View Profile
                      </Button>
                      <Button 
                        variant="outline" 
                        className="border-gray-700 text-gray-400 hover:text-red-400 hover:border-red-600"
                        onClick={() => handleDeleteProfile(member.id)}
                        disabled={deleteProfileMutation.isPending}
                        title="Delete Profile"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredStaff.length === 0 && (
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardContent className="py-16 text-center">
                <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No staff members found</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}