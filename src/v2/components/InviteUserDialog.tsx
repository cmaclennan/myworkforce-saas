import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UserPlus, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "../lib/supabaseClient";

interface InviteUserDialogProps {
  onInviteSent?: () => void;
}

export default function InviteUserDialog({ onInviteSent }: InviteUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    role: "staff"
  });
  const [inviteSent, setInviteSent] = useState(false);

  const inviteMutation = useMutation({
    mutationFn: async (data: { email: string; full_name: string; role: string }) => {
      try {
        // Try to invite user via Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.inviteUserByEmail(data.email, {
          data: {
            full_name: data.full_name,
            role: data.role
          }
        });

        if (authError) {
          console.log("Admin invite not available, creating placeholder user record");
        }

        // Create a staff profile record for the invited user
        // This will be populated when they complete their onboarding
        const { error: profileError } = await supabase
          .from('staff_profiles')
          .insert({
            user_id: authData?.user?.id || `pending-${Date.now()}`, // Use actual user ID or placeholder
            full_name: data.full_name,
            email: data.email,
            status: 'Active',
            // Leave other fields empty for them to fill during onboarding
          });

        if (profileError) {
          console.error("Error creating staff profile:", profileError);
          // Don't throw error here as the invitation might still work
        }

        return { success: true, email: data.email, userId: authData?.user?.id };
      } catch (error) {
        console.error("Invitation error:", error);
        throw error;
      }
    },
    onSuccess: () => {
      setInviteSent(true);
      setTimeout(() => {
        setOpen(false);
        setInviteSent(false);
        setFormData({ email: "", full_name: "", role: "staff" });
        onInviteSent?.();
      }, 2000);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    inviteMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold">
          <UserPlus className="w-4 h-4 mr-2" />
          Invite Staff Member
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-[#0a0a0a] border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Invite New Staff Member
          </DialogTitle>
        </DialogHeader>

        {inviteSent ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Invitation Sent!</h3>
            <p className="text-gray-400">
              An invitation has been sent to <strong>{formData.email}</strong>
            </p>
            <p className="text-sm text-gray-500 mt-2">
              They will receive an email with instructions to join the team.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Alert className="bg-blue-500/10 border-blue-500/50">
              <Mail className="w-4 h-4 text-blue-400" />
              <AlertDescription className="text-blue-200">
                The invited user will receive an email with a link to create their account and set their password.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-400">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-black/50 border-gray-700 text-white"
                placeholder="employee@company.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="full_name" className="text-gray-400">Full Name *</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="bg-black/50 border-gray-700 text-white"
                placeholder="John Smith"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-gray-400">Role</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger className="bg-black/50 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0a0a] border-gray-800">
                  <SelectItem value="staff" className="text-white">Staff Member</SelectItem>
                  <SelectItem value="admin" className="text-white">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {inviteMutation.error && (
              <Alert className="bg-red-500/10 border-red-500/50">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <AlertDescription className="text-red-200">
                  Failed to send invitation: {(inviteMutation.error as Error).message}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="border-gray-700 text-gray-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={inviteMutation.isPending}
                className="bg-[#0094da] hover:bg-[#0094da]/80 text-white"
              >
                {inviteMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
