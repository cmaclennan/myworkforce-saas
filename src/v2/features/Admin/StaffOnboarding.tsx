import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, FileText, DollarSign, Shield, CheckCircle2 } from "lucide-react";
import { useAuthV2 } from "../../app/AuthProvider";
import { listAllProfiles } from "../../entities/profiles";
import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabaseClient";

export default function StaffOnboarding() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("user_id");
  const { user } = useAuthV2();
  
  const [targetUser, setTargetUser] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(userId || "");
  const [profile, setProfile] = useState({
    employee_number: "",
    position: "",
    department: "Pool Services",
    phone: "",
    address: "",
    date_of_birth: "",
    start_date: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    tax_file_number: "",
    tax_free_threshold: true,
    has_help_debt: false,
    has_sfss_debt: false,
    bank_account_name: "",
    bank_bsb: "",
    bank_account_number: "",
    super_fund_name: "",
    super_fund_abn: "",
    super_fund_usi: "",
    super_member_number: "",
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");

  // Get all profiles for admin
  const { data: allProfiles = [] } = useQuery({
    queryKey: ['profiles', 'all'],
    queryFn: listAllProfiles,
    enabled: user?.role === 'admin'
  });

  // Get all users for admin (using profiles data)
  const { data: allUsers = [] } = useQuery({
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

  const loadData = useCallback(async () => {
    // For staff users, automatically use their own user ID
    const targetUserId = user?.role === 'staff' ? user.id : (selectedUserId || userId);
    
    if (targetUserId) {
      // For admins, they can view any user's onboarding
      // For staff, they can only view their own onboarding
      if (user?.role === 'admin' || (user?.role === 'staff' && targetUserId === user.id)) {
        // For staff, fetch their own profile directly
        if (user?.role === 'staff') {
          const { data: staffProfile, error } = await supabase
            .from('staff_profiles')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();
          
          if (staffProfile) {
            setProfile(prevProfile => ({ ...prevProfile, ...staffProfile }));
          } else {
            setProfile(prevProfile => ({ ...prevProfile, user_id: user.id }));
          }
        } else {
          // For admins, use the pre-loaded data
          const target = allUsers.find(u => u.id === targetUserId);
          setTargetUser(target);

          const userProfile = allProfiles.find(p => p.user_id === targetUserId);
          if (userProfile) {
            setProfile(prevProfile => ({ ...prevProfile, ...userProfile }));
          } else {
            setProfile(prevProfile => ({ ...prevProfile, user_id: targetUserId }));
          }
        }
      }
    }
  }, [selectedUserId, userId, user?.role, user?.id, allUsers, allProfiles]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      if (profileData.id) {
        const { data, error } = await supabase
          .from('staff_profiles')
          .update(profileData)
          .eq('id', profileData.id)
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('staff_profiles')
          .insert(profileData)
          .select()
          .single();
        if (error) throw error;
        return data;
      }
    }
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProfileMutation.mutateAsync(profile);
      alert("Profile saved successfully!");
    } catch (error) {
      alert("Error saving profile: " + (error as Error).message);
    }
    setSaving(false);
  };

  const isComplete = (section: string) => {
    switch (section) {
      case "personal":
        return profile.employee_number && profile.position && profile.department && profile.phone && profile.address && profile.date_of_birth;
      case "tax":
        return profile.tax_file_number && profile.tfn_declaration_completed;
      case "bank":
        return profile.bank_account_name && profile.bank_bsb && profile.bank_account_number;
      case "super":
        return profile.super_fund_name && profile.super_fund_usi && profile.super_choice_completed;
      default:
        return false;
    }
  };

  // Allow both admin and staff users to access onboarding
  // Admin can manage all users, staff can manage their own profile

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Staff Onboarding</h1>
          <p className="text-gray-400">
            {user?.role === 'admin' 
              ? "Complete new employee setup and manage existing profiles"
              : "Complete your employee profile and onboarding information"
            }
          </p>
        </div>

        {user?.role === 'admin' && (
          <Card className="bg-[#0a0a0a] border-gray-800 mb-6">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <Label className="text-gray-400">Select Employee</Label>
                  <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                    <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                      <SelectValue placeholder="Choose an employee to manage their onboarding" />
                    </SelectTrigger>
                    <SelectContent>
                      {allUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.full_name} ({user.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedUserId && (
                  <div className="text-sm text-gray-400">
                    Managing onboarding for: <strong className="text-white">{targetUser?.full_name || "Loading..."}</strong>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}


        {((user?.role === 'admin' && selectedUserId) || (user?.role === 'staff')) && (
          <>
            <Card className="bg-[#0a0a0a] border-gray-800 mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-3">
                  {isComplete("personal") ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
                  )}
                  <span className={isComplete("personal") ? "text-white" : "text-gray-500"}>Personal Info</span>
                </div>
                <div className="flex items-center gap-3">
                  {isComplete("tax") ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
                  )}
                  <span className={isComplete("tax") ? "text-white" : "text-gray-500"}>Tax Details</span>
                </div>
                <div className="flex items-center gap-3">
                  {isComplete("bank") ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
                  )}
                  <span className={isComplete("bank") ? "text-white" : "text-gray-500"}>Bank Details</span>
                </div>
                <div className="flex items-center gap-3">
                  {isComplete("super") ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
                  )}
                  <span className={isComplete("super") ? "text-white" : "text-gray-500"}>Superannuation</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-[#0a0a0a] border border-gray-800">
            <TabsTrigger value="personal" className="data-[state=active]:bg-[#0094da] data-[state=active]:text-white">
              Personal Information
            </TabsTrigger>
            <TabsTrigger value="tax" className="data-[state=active]:bg-[#0094da] data-[state=active]:text-white">
              Tax Details
            </TabsTrigger>
            <TabsTrigger value="bank" className="data-[state=active]:bg-[#0094da] data-[state=active]:text-white">
              Banking
            </TabsTrigger>
            <TabsTrigger value="super" className="data-[state=active]:bg-[#0094da] data-[state=active]:text-white">
              Superannuation
            </TabsTrigger>
          </TabsList>

          <TabsContent value="personal">
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Personal & Employment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Employee Number *</Label>
                    <Input
                      value={profile.employee_number}
                      onChange={(e) => setProfile({ ...profile, employee_number: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="e.g., EMP001"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Position/Job Title *</Label>
                    <Input
                      value={profile.position}
                      onChange={(e) => setProfile({ ...profile, position: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="e.g., Pool Technician"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Department *</Label>
                    <Select
                      value={profile.department}
                      onValueChange={(value) => setProfile({ ...profile, department: value })}
                    >
                      <SelectTrigger className="bg-black/50 border-gray-700 text-white mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0a0a0a] border-gray-800">
                        <SelectItem value="Pool Services" className="text-white">Pool Services</SelectItem>
                        <SelectItem value="LPG Delivery" className="text-white">LPG Delivery</SelectItem>
                        <SelectItem value="Administration" className="text-white">Administration</SelectItem>
                        <SelectItem value="Management" className="text-white">Management</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-gray-400">Start Date *</Label>
                    <Input
                      type="date"
                      value={profile.start_date}
                      onChange={(e) => setProfile({ ...profile, start_date: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Date of Birth *</Label>
                    <Input
                      type="date"
                      value={profile.date_of_birth}
                      onChange={(e) => setProfile({ ...profile, date_of_birth: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Phone Number *</Label>
                    <Input
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="Mobile number"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-gray-400">Residential Address *</Label>
                  <Input
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    className="bg-black/50 border-gray-700 text-white mt-1"
                    placeholder="Full address"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Emergency Contact Name</Label>
                    <Input
                      value={profile.emergency_contact_name}
                      onChange={(e) => setProfile({ ...profile, emergency_contact_name: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Emergency Contact Phone</Label>
                    <Input
                      value={profile.emergency_contact_phone}
                      onChange={(e) => setProfile({ ...profile, emergency_contact_phone: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tax">
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Tax File Number Declaration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Tax File Number *</Label>
                    <Input
                      value={profile.tax_file_number}
                      onChange={(e) => setProfile({ ...profile, tax_file_number: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="9 digit TFN"
                      maxLength={9}
                    />
                    <p className="text-xs text-gray-500 mt-1">Must be kept confidential and secure</p>
                  </div>
                  <div>
                    <Label className="text-gray-400">TFN Declaration Date</Label>
                    <Input
                      type="date"
                      value={profile.tfn_declaration_date}
                      onChange={(e) => setProfile({ ...profile, tfn_declaration_date: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                    />
                  </div>
                </div>
                <div className="space-y-3 p-4 bg-black/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="tax_free_threshold"
                      checked={profile.tax_free_threshold || false}
                      onCheckedChange={(checked) => setProfile({ ...profile, tax_free_threshold: checked })}
                      className="border-gray-600"
                    />
                    <label htmlFor="tax_free_threshold" className="text-white text-sm">
                      Claim tax-free threshold ($18,200)
                    </label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="has_help_debt"
                      checked={profile.has_help_debt || false}
                      onCheckedChange={(checked) => setProfile({ ...profile, has_help_debt: checked })}
                      className="border-gray-600"
                    />
                    <label htmlFor="has_help_debt" className="text-white text-sm">
                      Has HELP/HECS debt
                    </label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="has_sfss_debt"
                      checked={profile.has_sfss_debt || false}
                      onCheckedChange={(checked) => setProfile({ ...profile, has_sfss_debt: checked })}
                      className="border-gray-600"
                    />
                    <label htmlFor="has_sfss_debt" className="text-white text-sm">
                      Has Student Financial Supplement Scheme (SFSS) debt
                    </label>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                  <Checkbox
                    id="tfn_declaration_completed"
                    checked={profile.tfn_declaration_completed || false}
                    onCheckedChange={(checked) => setProfile({ ...profile, tfn_declaration_completed: checked })}
                    className="border-green-600"
                  />
                  <label htmlFor="tfn_declaration_completed" className="text-white text-sm font-medium">
                    TFN declaration form completed and signed by employee
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bank">
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Banking Details for Pay
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-400">Account Name *</Label>
                  <Input
                    value={profile.bank_account_name}
                    onChange={(e) => setProfile({ ...profile, bank_account_name: e.target.value })}
                    className="bg-black/50 border-gray-700 text-white mt-1"
                    placeholder="As shown on bank statement"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">BSB *</Label>
                    <Input
                      value={profile.bank_bsb}
                      onChange={(e) => setProfile({ ...profile, bank_bsb: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="XXX-XXX"
                      maxLength={7}
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Account Number *</Label>
                    <Input
                      value={profile.bank_account_number}
                      onChange={(e) => setProfile({ ...profile, bank_account_number: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="Account number"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="super">
            <Card className="bg-[#0a0a0a] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Superannuation Fund Choice
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-400">Super Fund Name *</Label>
                  <Input
                    value={profile.super_fund_name}
                    onChange={(e) => setProfile({ ...profile, super_fund_name: e.target.value })}
                    className="bg-black/50 border-gray-700 text-white mt-1"
                    placeholder="e.g., Australian Super, REST, Hostplus"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Fund ABN</Label>
                    <Input
                      value={profile.super_fund_abn}
                      onChange={(e) => setProfile({ ...profile, super_fund_abn: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="11 digit ABN"
                      maxLength={11}
                    />
                  </div>
                  <div>
                    <Label className="text-gray-400">Unique Superannuation Identifier (USI) *</Label>
                    <Input
                      value={profile.super_fund_usi}
                      onChange={(e) => setProfile({ ...profile, super_fund_usi: e.target.value })}
                      className="bg-black/50 border-gray-700 text-white mt-1"
                      placeholder="USI from fund"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-gray-400">Member Number</Label>
                  <Input
                    value={profile.super_member_number}
                    onChange={(e) => setProfile({ ...profile, super_member_number: e.target.value })}
                    className="bg-black/50 border-gray-700 text-white mt-1"
                    placeholder="Member/account number"
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Super Choice Form Date</Label>
                  <Input
                    type="date"
                    value={profile.super_choice_date}
                    onChange={(e) => setProfile({ ...profile, super_choice_date: e.target.value })}
                    className="bg-black/50 border-gray-700 text-white mt-1"
                  />
                </div>
                <div className="flex items-center space-x-3 p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                  <Checkbox
                    id="super_choice_completed"
                    checked={profile.super_choice_completed || false}
                    onCheckedChange={(checked) => setProfile({ ...profile, super_choice_completed: checked })}
                    className="border-green-600"
                  />
                  <label htmlFor="super_choice_completed" className="text-white text-sm font-medium">
                    Superannuation Standard Choice Form completed and signed by employee
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

          <div className="flex justify-end gap-4 mt-6">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold px-8"
            >
              {saving ? "Saving..." : "Save Onboarding Details"}
            </Button>
          </div>
          </>
        )}

        {user?.role === 'admin' && !selectedUserId && (
          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="py-16 text-center">
              <UserPlus className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">Select an employee to manage their onboarding</p>
              <p className="text-sm text-gray-500">
                Choose an employee from the dropdown above to view and edit their onboarding information.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}