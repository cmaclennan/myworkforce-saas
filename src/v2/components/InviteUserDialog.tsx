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
import { sendInvitationEmail } from "../lib/resend";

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
        // Generate a unique placeholder user ID for the invitation
        const placeholderUserId = `invited-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Create a staff profile record for the invited user
        // This will be linked to their actual user account when they sign up
        const { error: profileError } = await supabase
          .from('staff_profiles')
          .insert({
            user_id: placeholderUserId,
            full_name: data.full_name,
            email: data.email,
            status: 'Invited',
            position: data.role === 'admin' ? 'Administrator' : 'Staff Member',
            department: 'General', // Default department
            employee_number: `INV-${Date.now()}`, // Temporary employee number
            // Leave other fields empty for them to fill during onboarding
          });

        if (profileError) {
          console.error("Error creating staff profile:", profileError);
          throw new Error(`Failed to create staff profile: ${profileError.message}`);
        }

        // Send invitation email via Resend
        const signupUrl = `${window.location.origin}/signup`;
        const emailResult = await sendInvitationEmail({
          email: data.email,
          fullName: data.full_name,
          role: data.role === 'admin' ? 'Administrator' : 'Staff Member',
          signupUrl: signupUrl
        });

        return { 
          success: true, 
          email: data.email, 
          userId: placeholderUserId,
          messageId: emailResult.messageId,
          message: "Invitation email sent successfully!"
        };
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
      <DialogContent 
        className="bg-[#0a0a0a] border-gray-800 text-white"
        aria-describedby="invite-dialog-description"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Invite New Staff Member
          </DialogTitle>
        </DialogHeader>
        <div id="invite-dialog-description" className="sr-only">
          Dialog for inviting a new staff member to the H2O Warehouse team
        </div>

        {inviteSent ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Invitation Sent!</h3>
            <p className="text-gray-400">
              Invitation email sent to <strong>{formData.email}</strong>
            </p>
            <p className="text-sm text-gray-500 mt-2">
              They will receive an email with instructions to create their account and join the team.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Alert className="bg-blue-500/10 border-blue-500/50">
              <Mail className="w-4 h-4 text-blue-400" />
              <AlertDescription className="text-blue-200">
                An invitation email will be sent to the user with instructions to create their account and join the team.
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
