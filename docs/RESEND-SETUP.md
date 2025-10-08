# Resend Email Setup Guide

## Overview

The H2O Warehouse Staff Portal uses Resend for sending invitation emails to new staff members. This guide will help you set up Resend for your deployment.

## Prerequisites

- Resend account (sign up at [resend.com](https://resend.com))
- Domain for sending emails (optional but recommended)

## Setup Steps

### 1. Create Resend Account

1. Go to [resend.com](https://resend.com)
2. Sign up for a free account
3. Verify your email address

### 2. Get API Key

1. Log into your Resend dashboard
2. Go to **API Keys** section
3. Click **Create API Key**
4. Give it a name (e.g., "H2O Warehouse Staff Portal")
5. Copy the API key (starts with `re_`)

### 3. Configure Environment Variable

Add your Resend API key to your environment variables:

```env
VITE_RESEND_API_KEY=re_your_api_key_here
```

### 4. Domain Setup (Recommended)

For production use, you should verify a domain:

1. In Resend dashboard, go to **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `h2owarehouse.com.au`)
4. Follow the DNS setup instructions
5. Update the email sender in `src/v2/lib/resend.ts`:

```typescript
from: 'H2O Warehouse <noreply@h2owarehouse.com.au>'
```

### 5. Test Email Sending

1. Deploy your application with the Resend API key
2. Go to Staff Management page
3. Click "Invite Staff Member"
4. Fill in the form and send invitation
5. Check that the email is received

## Email Template

The invitation email includes:

- Professional H2O Warehouse branding
- Welcome message with staff member's name and role
- Direct link to signup page
- List of features they'll have access to
- Clear call-to-action button

## Troubleshooting

### Common Issues

**Email not sending:**
- Check API key is correct
- Verify domain is properly configured
- Check Resend dashboard for error logs

**Emails going to spam:**
- Verify your domain with Resend
- Set up SPF/DKIM records
- Use a professional sender address

**API key errors:**
- Ensure key starts with `re_`
- Check key hasn't expired
- Verify key has proper permissions

### Testing

You can test the email functionality by:

1. Using Resend's test mode
2. Sending to your own email first
3. Checking Resend dashboard for delivery status

## Production Considerations

### Security
- Never commit API keys to version control
- Use environment variables for all sensitive data
- Rotate API keys regularly

### Monitoring
- Monitor email delivery rates
- Set up alerts for failed sends
- Track bounce rates and complaints

### Scaling
- Resend free tier: 3,000 emails/month
- Paid plans available for higher volumes
- Consider email queuing for high-volume sends

## Support

For Resend-specific issues:
- Check [Resend documentation](https://resend.com/docs)
- Contact Resend support
- Check Resend status page

For application issues:
- Check browser console for errors
- Verify environment variables
- Contact CODEFORGE 3D support

---

**Built by CODEFORGE 3D**
