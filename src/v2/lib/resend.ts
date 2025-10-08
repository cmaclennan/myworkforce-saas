import { Resend } from 'resend'

// Initialize Resend client
const resend = new Resend(import.meta.env.VITE_RESEND_API_KEY)

export interface InvitationEmailData {
  email: string
  fullName: string
  role: string
  signupUrl: string
}

export async function sendInvitationEmail(data: InvitationEmailData) {
  try {
    const { email, fullName, role, signupUrl } = data
    
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to H2O Warehouse</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #0094da; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { display: inline-block; background: #0094da; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
            .logo { max-width: 150px; height: auto; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to H2O Warehouse</h1>
            </div>
            <div class="content">
              <h2>Hello ${fullName},</h2>
              <p>You've been invited to join the H2O Warehouse team as a <strong>${role}</strong>.</p>
              <p>To get started, please create your account by clicking the button below:</p>
              <div style="text-align: center;">
                <a href="${signupUrl}" class="button">Create Your Account</a>
              </div>
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #0094da;">${signupUrl}</p>
              <p>Once you create your account, you'll have access to:</p>
              <ul>
                <li>Time Clock for tracking your work hours</li>
                <li>Reference Library with company policies and procedures</li>
                <li>Your personal documents and training records</li>
                ${role === 'admin' ? '<li>Admin tools for managing staff and reports</li>' : ''}
              </ul>
              <p>If you have any questions, please contact your administrator.</p>
              <p>Welcome to the team!</p>
            </div>
            <div class="footer">
              <p>This invitation was sent by H2O Warehouse Staff Portal</p>
              <p>Built by CODEFORGE 3D</p>
            </div>
          </div>
        </body>
      </html>
    `

    const result = await resend.emails.send({
      from: 'H2O Warehouse <noreply@h2owarehouse.com.au>', // You'll need to verify this domain
      to: [email],
      subject: `Welcome to H2O Warehouse - Create Your Account`,
      html: emailHtml,
    })

    return { success: true, messageId: result.data?.id }
  } catch (error) {
    console.error('Error sending invitation email:', error)
    throw new Error('Failed to send invitation email')
  }
}
