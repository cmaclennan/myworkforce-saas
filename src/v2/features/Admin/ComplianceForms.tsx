import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, FileCheck } from "lucide-react";
import { format } from "date-fns";
import { useAuthV2 } from "../../app/AuthProvider";
import { listAllProfiles } from "../../entities/profiles";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabaseClient";

export default function ComplianceForms() {
  const { user } = useAuthV2();
  const [selectedUserId, setSelectedUserId] = useState("");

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

  const generateTFNDeclaration = () => {
    const user = users.find(u => u.id === selectedUserId);
    const profile = profiles.find(p => p.user_id === selectedUserId);
    
    if (!user || !profile) return;

    const formContent = `
<!DOCTYPE html>
<html>
<head>
    <title>H2O Warehouse - TFN Declaration & Super Choice Form</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
        .header { text-align: center; margin-bottom: 30px; }
        .company-info { background: #f5f5f5; padding: 15px; margin-bottom: 20px; }
        .section { margin-bottom: 25px; }
        .section-title { font-weight: bold; font-size: 16px; margin-bottom: 10px; }
        .field { margin-bottom: 8px; }
        .field-label { font-weight: bold; }
        .field-value { margin-left: 10px; }
        .checkbox-group { margin: 10px 0; }
        .checkbox { margin-right: 5px; }
        .signature-line { border-bottom: 1px solid #000; width: 200px; display: inline-block; margin: 0 10px; }
        .declaration { background: #f9f9f9; padding: 15px; margin: 20px 0; }
        .privacy { background: #e8f4f8; padding: 10px; margin: 15px 0; font-size: 12px; }
        .notes { background: #fff3cd; padding: 10px; margin: 15px 0; font-size: 12px; }
        @media print { body { margin: 0; } .no-print { display: none; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>H2O WAREHOUSE — New Employee Form</h1>
        <h2>TFN Declaration + Superannuation Standard Choice</h2>
    </div>

    <div class="company-info">
        <strong>Employer:</strong> H2O Warehouse Pty Ltd (H2O Warehouse)<br>
        <strong>ABN:</strong> 15 159 109 332<br>
        <strong>Phone:</strong> 0417 199 691 / 0417 199 692<br>
        <strong>Email:</strong> sales@h2owarehouse.com.au<br>
        <strong>Return method:</strong> Complete in Workforce Hub or print and return to HR (scan/email to sales@h2owarehouse.com.au or deliver in person).
    </div>

    <p><strong>Please print clearly. Sections A–C must be completed.</strong></p>

    <div class="section">
        <div class="section-title">SECTION A — Employee details</div>
        <div class="field">
            <span class="field-label">Family name:</span>
            <span class="field-value">${user.full_name?.split(' ').pop() || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Given names:</span>
            <span class="field-value">${user.full_name?.split(' ').slice(0, -1).join(' ') || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Date of birth (DD/MM/YYYY):</span>
            <span class="field-value">${profile.date_of_birth ? format(new Date(profile.date_of_birth), "dd/MM/yyyy") : "___/___/_____"}</span>
        </div>
        <div class="field">
            <span class="field-label">Home address:</span>
            <span class="field-value">${profile.address || "___________________________________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Postal address (if different):</span>
            <span class="field-value">___________________________________________</span>
        </div>
        <div class="field">
            <span class="field-label">Contact phone:</span>
            <span class="field-value">${profile.phone || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Email:</span>
            <span class="field-value">${user.email || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Start date of employment (DD/MM/YYYY):</span>
            <span class="field-value">${profile.start_date ? format(new Date(profile.start_date), "dd/MM/yyyy") : "___/___/_____"}</span>
        </div>
        <div class="field">
            <span class="field-label">Occupation:</span>
            <span class="field-value">${profile.position || "___________________"}</span>
        </div>
    </div>

    <div class="section">
        <div class="section-title">SECTION B — Tax File Number (TFN) declaration</div>
        <p><strong>Important:</strong> You are not required to provide your TFN. If you do not provide it, tax may be withheld at the highest marginal rate.</p>
        
        <div class="field">
            <span class="field-label">Tax file number (TFN):</span>
            <span class="field-value">${profile.tax_file_number || "___________________________"}</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">Are you an Australian resident for tax purposes? (tick)</span>
            <span class="checkbox">Yes ☐</span>
            <span class="checkbox">No ☐</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">Do you want to claim the tax-free threshold from this employer? (tick)</span>
            <span class="checkbox">Yes ${profile.tax_free_threshold ? '☑' : '☐'}</span>
            <span class="checkbox">No ${!profile.tax_free_threshold ? '☑' : '☐'}</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">Do you have a HELP/HECS/TSL/Financial Supplement or other study assistance debt? (tick)</span>
            <span class="checkbox">Yes ${profile.has_help_debt ? '☑' : '☐'}</span>
            <span class="checkbox">No ${!profile.has_help_debt ? '☑' : '☐'}</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">Do you have an accumulated HELP debt for overseas study? (tick)</span>
            <span class="checkbox">Yes ☐</span>
            <span class="checkbox">No ☐</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">Do you receive Australian Government pensions or allowances and have been provided with a PAYG payment summary that shows tax-free government pensions or allowances? (tick)</span>
            <span class="checkbox">Yes ☐</span>
            <span class="checkbox">No ☐</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">Are you an employee who will be paid solely for your employment outside Australia? (tick)</span>
            <span class="checkbox">Yes ☐</span>
            <span class="checkbox">No ☐</span>
        </div>
        
        <div class="declaration">
            <strong>Employee declaration (TFN)</strong><br>
            I declare that the information I have given on this form is true and correct. I understand that it is unlawful for anyone to require me to provide my TFN except where authorised by law and that if I do not provide my TFN I may be taxed at a higher rate.<br><br>
            Employee signature: <span class="signature-line"></span>  Date: ___ / ___ / ______
        </div>
        
        <div class="privacy">
            <strong>Privacy collection statement (brief)</strong><br>
            We collect your TFN and personal information under the Taxation Administration Act to meet our PAYG withholding and superannuation obligations. Your TFN will only be used for purposes permitted by law. For our full privacy policy contact HR or see sales@h2owarehouse.com.au.
        </div>
    </div>

    <div class="section">
        <div class="section-title">SECTION C — Superannuation Standard Choice</div>
        <p>You have the right to choose the complying superannuation fund to receive employer super contributions. If you do not choose a fund you must notify us of a complying fund; until you do we cannot pay contributions.</p>
        
        <div class="field">
            <span class="field-label">Employee full name:</span>
            <span class="field-value">${user.full_name || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Date of birth (DD/MM/YYYY):</span>
            <span class="field-value">${profile.date_of_birth ? format(new Date(profile.date_of_birth), "dd/MM/yyyy") : "___/___/_____"}</span>
        </div>
        <div class="field">
            <span class="field-label">Employer:</span>
            <span class="field-value">H2O Warehouse Pty Ltd</span>
        </div>
        <div class="field">
            <span class="field-label">Employer ABN:</span>
            <span class="field-value">15 159 109 332</span>
        </div>
        
        <p><strong>I choose the following complying superannuation fund to receive my employer super guarantee contributions:</strong></p>
        
        <div class="field">
            <span class="field-label">Fund name:</span>
            <span class="field-value">${profile.super_fund_name || "______________________________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Fund ABN:</span>
            <span class="field-value">${profile.super_fund_abn || "_______________________________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Unique Superannuation Identifier (USI) or RSEID (if known):</span>
            <span class="field-value">${profile.super_fund_usi || "____________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Membership/reference number (if known):</span>
            <span class="field-value">${profile.super_member_number || "________________"}</span>
        </div>
        
        <div class="checkbox-group">
            <span class="field-label">I do not wish to provide my TFN to my chosen super fund (optional):</span>
            <span class="checkbox">Yes ☐</span>
            <span class="checkbox">No ☐</span>
        </div>
        
        <div class="declaration">
            <strong>Employee declaration (super choice)</strong><br>
            I declare that the information I have given on this form is true and correct and that the fund nominated above is a complying superannuation fund.<br><br>
            Employee signature: <span class="signature-line"></span>  Date: ___ / ___ / ______
        </div>
        
        <div class="section-title">Employer use only</div>
        <div class="field">
            <span class="field-label">Default fund:</span>
            <span class="field-value">None — employee must nominate a complying fund.</span>
        </div>
        <div class="field">
            <span class="field-label">Date super choice received:</span>
            <span class="field-value">___ / ___ / ______</span>
        </div>
        <div class="field">
            <span class="field-label">Date forwarded to fund / method:</span>
            <span class="field-value">___________________________</span>
        </div>
        <div class="field">
            <span class="field-label">Employer signature/name:</span>
            <span class="field-value">_______________________________</span>
        </div>
    </div>

    <div class="notes">
        <strong>Notes for employees</strong><br>
        • If you do not nominate a complying super fund, H2O Warehouse cannot pay contributions until you provide details of a complying fund.<br>
        • You may change your super fund in future by completing a new Standard Choice form.
    </div>
</body>
</html>
    `.trim();

    const blob = new Blob([formContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `H2O-Warehouse-TFN-Super-Form-${user.full_name?.replace(/\s+/g, '-')}.html`;
    a.click();
  };

  const generateSuperChoice = () => {
    const user = users.find(u => u.id === selectedUserId);
    const profile = profiles.find(p => p.user_id === selectedUserId);
    
    if (!user || !profile) return;

    const formContent = `
<!DOCTYPE html>
<html>
<head>
    <title>H2O Warehouse - Superannuation Standard Choice Form</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
        .header { text-align: center; margin-bottom: 30px; }
        .company-info { background: #f5f5f5; padding: 15px; margin-bottom: 20px; }
        .section { margin-bottom: 25px; }
        .section-title { font-weight: bold; font-size: 16px; margin-bottom: 10px; }
        .field { margin-bottom: 8px; }
        .field-label { font-weight: bold; }
        .field-value { margin-left: 10px; }
        .signature-line { border-bottom: 1px solid #000; width: 200px; display: inline-block; margin: 0 10px; }
        .declaration { background: #f9f9f9; padding: 15px; margin: 20px 0; }
        .notes { background: #fff3cd; padding: 10px; margin: 15px 0; font-size: 12px; }
        @media print { body { margin: 0; } .no-print { display: none; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>H2O WAREHOUSE</h1>
        <h2>Superannuation Standard Choice Form</h2>
    </div>

    <div class="company-info">
        <strong>Employer:</strong> H2O Warehouse Pty Ltd (H2O Warehouse)<br>
        <strong>ABN:</strong> 15 159 109 332<br>
        <strong>Phone:</strong> 0417 199 691 / 0417 199 692<br>
        <strong>Email:</strong> sales@h2owarehouse.com.au
    </div>

    <div class="section">
        <div class="section-title">Employee Details</div>
        <div class="field">
            <span class="field-label">Full Name:</span>
            <span class="field-value">${user.full_name || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Date of Birth (DD/MM/YYYY):</span>
            <span class="field-value">${profile.date_of_birth ? format(new Date(profile.date_of_birth), "dd/MM/yyyy") : "___/___/_____"}</span>
        </div>
        <div class="field">
            <span class="field-label">Employee Number:</span>
            <span class="field-value">${profile.employee_number || "___________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Start Date (DD/MM/YYYY):</span>
            <span class="field-value">${profile.start_date ? format(new Date(profile.start_date), "dd/MM/yyyy") : "___/___/_____"}</span>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Employer Details</div>
        <div class="field">
            <span class="field-label">Employer Name:</span>
            <span class="field-value">H2O Warehouse Pty Ltd</span>
        </div>
        <div class="field">
            <span class="field-label">Employer ABN:</span>
            <span class="field-value">15 159 109 332</span>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Superannuation Fund Choice</div>
        <p>I choose the following complying superannuation fund to receive my employer super guarantee contributions:</p>
        
        <div class="field">
            <span class="field-label">Fund Name:</span>
            <span class="field-value">${profile.super_fund_name || "______________________________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Fund ABN:</span>
            <span class="field-value">${profile.super_fund_abn || "_______________________________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Unique Superannuation Identifier (USI) or RSEID:</span>
            <span class="field-value">${profile.super_fund_usi || "____________________"}</span>
        </div>
        <div class="field">
            <span class="field-label">Member Number:</span>
            <span class="field-value">${profile.super_member_number || "________________"}</span>
        </div>
    </div>

    <div class="declaration">
        <strong>Employee Declaration</strong><br>
        I declare that the information I have given on this form is true and correct and that the fund nominated above is a complying superannuation fund.<br><br>
        Employee signature: <span class="signature-line"></span>  Date: ___ / ___ / ______
    </div>

    <div class="section">
        <div class="section-title">Employer Use Only</div>
        <div class="field">
            <span class="field-label">Date Super Choice Received:</span>
            <span class="field-value">___ / ___ / ______</span>
        </div>
        <div class="field">
            <span class="field-label">Date Forwarded to Fund / Method:</span>
            <span class="field-value">___________________________</span>
        </div>
        <div class="field">
            <span class="field-label">Employer Signature/Name:</span>
            <span class="field-value">_______________________________</span>
        </div>
    </div>

    <div class="notes">
        <strong>Important Notes:</strong><br>
        • You have the right to choose the complying superannuation fund to receive employer super contributions.<br>
        • If you do not choose a fund you must notify us of a complying fund; until you do we cannot pay contributions.<br>
        • You may change your super fund in future by completing a new Standard Choice form.<br>
        • For more information about superannuation, visit the ATO website at ato.gov.au
    </div>
</body>
</html>
    `.trim();

    const blob = new Blob([formContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `H2O-Warehouse-Super-Choice-${user.full_name?.replace(/\s+/g, '-')}.html`;
    a.click();
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-black p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="py-16 text-center">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Admin access required</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const selectedUser = users.find(u => u.id === selectedUserId);
  const selectedProfile = profiles.find(p => p.user_id === selectedUserId);

  return (
    <div className="min-h-screen bg-black p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Compliance Forms</h1>
          <p className="text-gray-400">Generate TFN and Super declarations</p>
        </div>


        <Card className="bg-[#0a0a0a] border-gray-800 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Select Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger className="bg-black/50 border-gray-700 text-white">
                <SelectValue placeholder="Choose an employee" />
              </SelectTrigger>
              <SelectContent className="bg-[#0a0a0a] border-gray-800">
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id} className="text-white">
                    {user.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedUser && selectedProfile && (
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-[#0a0a0a] border-gray-800 hover:border-[#0094da]/50 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#0094da]" />
                  TFN Declaration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-400 text-sm">
                  Generate a TFN declaration form for {selectedUser.full_name}
                </p>
                {selectedProfile.tfn_declaration_completed ? (
                  <div className="flex items-center gap-2 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <FileCheck className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 text-sm">Declaration completed</span>
                  </div>
                ) : (
                  <div className="text-orange-400 text-sm">
                    Not yet completed in onboarding
                  </div>
                )}
                <Button
                  onClick={generateTFNDeclaration}
                  disabled={!selectedProfile.tax_file_number}
                  className="w-full bg-[#0094da] hover:bg-[#0094da]/80 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Combined TFN & Super Form
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-[#0a0a0a] border-gray-800 hover:border-[#a6ce39]/50 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#a6ce39]" />
                  Super Choice Form
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-400 text-sm">
                  Generate a superannuation choice form for {selectedUser.full_name}
                </p>
                {selectedProfile.super_choice_completed ? (
                  <div className="flex items-center gap-2 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <FileCheck className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 text-sm">Choice form completed</span>
                  </div>
                ) : (
                  <div className="text-orange-400 text-sm">
                    Not yet completed in onboarding
                  </div>
                )}
                <Button
                  onClick={generateSuperChoice}
                  disabled={!selectedProfile.super_fund_name || !selectedProfile.super_fund_usi}
                  className="w-full bg-[#a6ce39] hover:bg-[#a6ce39]/80 text-black font-semibold"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Super Form
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {!selectedUser && (
          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="py-16 text-center">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Select an employee to generate compliance forms</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}