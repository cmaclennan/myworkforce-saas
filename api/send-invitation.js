import { Resend } from 'resend'

// Check if Resend API key is available
if (!process.env.RESEND_API_KEY) {
  console.error('RESEND_API_KEY environment variable is not set')
}

const resend = new Resend(process.env.RESEND_API_KEY)

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // CORS headers for Vercel
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  try {
    // Check if Resend API key is available
    if (!process.env.RESEND_API_KEY) {
      return res.status(500).json({ 
        error: 'Email service not configured. Please contact administrator.' 
      })
    }

    const { email, fullName, role, signupUrl } = req.body

    // Validate required fields
    if (!email || !fullName || !role || !signupUrl) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' })
    }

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
                ${role === 'Administrator' ? '<li>Admin tools for managing staff and reports</li>' : ''}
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
      from: 'H2O Warehouse <noreply@h2owarehouse.com.au>',
      to: [email],
      subject: `Welcome to H2O Warehouse - Create Your Account`,
      html: emailHtml,
    })

    return res.status(200).json({ 
      success: true, 
      messageId: result.data?.id,
      message: 'Invitation email sent successfully'
    })

  } catch (error) {
    console.error('Error sending invitation email:', error)
    return res.status(500).json({ 
      error: 'Failed to send invitation email',
      details: error.message 
    })
  }
}
