# Deployment Guide

## Vercel Deployment

### Prerequisites
- Vercel account
- GitHub repository connected to Vercel
- Supabase project configured

### Environment Variables
Set these in your Vercel dashboard:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Deployment Steps

1. **Connect Repository**
   - Go to Vercel dashboard
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Build Settings**
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Add Environment Variables**
   - Go to Project Settings > Environment Variables
   - Add the Supabase variables listed above

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy your app

### Post-Deployment

1. **Verify PWA Functionality**
   - Test install prompt on mobile devices
   - Verify offline capabilities
   - Check service worker registration

2. **Test Core Features**
   - User authentication
   - Time clock functionality
   - Document upload/viewing
   - Admin features (if applicable)

3. **Monitor Performance**
   - Check Vercel analytics
   - Monitor Supabase usage
   - Test on various devices

## Database Setup

### Migration Scripts
Run these SQL scripts in order in your Supabase SQL editor:

1. `db/migrations/001_schema_hardening.sql`
2. `db/migrations/002_rls_and_helpers.sql`
3. `db/migrations/003_storage_policies.sql`

### Storage Buckets
Create these buckets in Supabase Storage:

- `documents` (private)
- `training` (private) 
- `references` (public)

Configure bucket policies via Supabase dashboard.

## Troubleshooting

### Common Issues

**Build Failures**
- Check environment variables are set
- Verify all dependencies are in package.json
- Check for TypeScript errors

**PWA Not Working**
- Ensure HTTPS is enabled (Vercel provides this)
- Check service worker registration in browser dev tools
- Verify manifest.json is generated correctly

**Database Connection Issues**
- Verify Supabase URL and keys
- Check RLS policies are properly configured
- Ensure database migrations have been run

### Support
For deployment issues, contact CODEFORGE 3D support.
