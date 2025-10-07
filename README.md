# H2O Warehouse Staff Portal

A comprehensive staff management portal built with React, Supabase, and Vite.

## Features

- **Authentication**: Secure login with Supabase Auth
- **Time Tracking**: Clock in/out functionality with real-time tracking
- **Document Management**: Upload and manage employee documents
- **Training Records**: Track certifications and training completion
- **Staff Management**: Admin tools for managing employee profiles
- **Payroll Reports**: Generate time-based payroll summaries
- **Compliance Forms**: Generate TFN and Super choice forms
- **Reference Library**: Company document management

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Supabase (Database + Auth + Storage)
- **UI**: Radix UI + Tailwind CSS
- **Deployment**: Vercel

## Prerequisites

- Node.js 18+ 
- Supabase account and project

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd h2o-warehouse-staff-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Setup**
   - Create a new Supabase project
   - Run the SQL schema provided in the migration guide
   - Set up Row Level Security policies

5. **Storage Setup**
   - Create storage buckets: `documents`, `training`, `references`
   - Configure bucket policies for authenticated users

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

## Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment

```bash
npm run build
# Upload dist/ folder to your hosting provider
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `VITE_APP_NAME` | Application name | No |
| `VITE_APP_VERSION` | Application version | No |

## Database Schema

The application uses the following main tables:
- `staff_profiles` - Employee profile information
- `time_entries` - Time tracking records
- `documents` - Employee documents
- `training_records` - Training and certification records
- `reference_documents` - Company reference materials

## Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control (admin/staff)
- Secure file uploads with Supabase Storage
- Environment variable protection

## Support

For technical support or questions, please contact the development team.

## Troubleshooting

- Favicon 404 in dev: add a `favicon.ico` to the project root or remove the link tag in `index.html`.