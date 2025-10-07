# H2O Warehouse Staff Portal - Setup Instructions

## 🚨 **Current Issue: RLS Policies Blocking Setup**

The application is working, but Row Level Security (RLS) policies are preventing the creation of staff profiles during initial setup.

## 🔧 **Quick Fix (Recommended)**

### **Step 1: Temporarily Disable RLS**

1. **Go to your Supabase Dashboard** → SQL Editor
2. **Run this command** to temporarily disable RLS:

```sql
-- Temporarily disable RLS for setup
ALTER TABLE staff_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE training_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents DISABLE ROW LEVEL SECURITY;
```

### **Step 2: Create Your Admin Account**

1. **Go to your app** at `http://localhost:3001`
2. **You'll be redirected to setup page**
3. **Fill in your admin details** and create the account
4. **Sign in** with your new admin credentials

### **Step 3: Re-enable RLS (After Setup)**

1. **Go back to Supabase SQL Editor**
2. **Run this command** to re-enable RLS:

```sql
-- Re-enable RLS after setup
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE reference_documents ENABLE ROW LEVEL SECURITY;

-- Create proper RLS policies
CREATE POLICY "Users can view their own profile" ON staff_profiles 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON staff_profiles 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Users can update their own profile" ON staff_profiles 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can update all profiles" ON staff_profiles 
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

CREATE POLICY "Admins can insert profiles" ON staff_profiles 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);
```

## 🎯 **Recommended Setup Process**

### **Step 1: Fix RLS Policies**
Choose one of the options above to resolve the RLS issue.

### **Step 2: Create Environment File**
Create a `.env` file in your project root:

```env
VITE_SUPABASE_URL=https://haarakgeyoyccqslywcy.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhYXJha2dleW95Y2Nxc2x5d2N5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3OTE5NTYsImV4cCI6MjA3NTM2Nzk1Nn0.V4XTz0C2OkDwoZ9ErqDwO9PSinHdmRuixqSmQbo2tO8
```

### **Step 3: Run the Application**
```bash
npm run dev
```

### **Step 4: Create First Admin**
1. Visit `http://localhost:3001`
2. You'll be redirected to the setup page
3. Create your admin account
4. Sign in and start inviting staff

## 🔒 **Security Notes**

- **RLS is important** for production security
- **Temporarily disabling RLS** is safe during initial setup
- **Re-enable RLS** after creating your first admin
- **The service role function** is a more secure long-term solution

## 🚀 **After Setup**

Once you have your first admin account:
1. **Re-enable RLS policies** (if you disabled them)
2. **Test the invitation system** by inviting a staff member
3. **Verify all functionality** works as expected
4. **Deploy to Vercel** when ready

## 📞 **Need Help?**

If you're still having issues:
1. Check the browser console for detailed error messages
2. Verify your Supabase project is active
3. Ensure all environment variables are set correctly
4. Check that the database tables exist and have the correct structure
