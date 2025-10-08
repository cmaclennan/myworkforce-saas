-- Time Off Requests Table
CREATE TABLE IF NOT EXISTS time_off_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('vacation', 'sick', 'personal', 'other')),
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_time_off_requests_user_id ON time_off_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_time_off_requests_status ON time_off_requests(status);
CREATE INDEX IF NOT EXISTS idx_time_off_requests_dates ON time_off_requests(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_time_off_requests_created_at ON time_off_requests(created_at);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_time_off_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_time_off_requests_updated_at
  BEFORE UPDATE ON time_off_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_time_off_requests_updated_at();

-- Enable RLS
ALTER TABLE time_off_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can view their own requests
CREATE POLICY "time_off_requests_select_own" ON time_off_requests
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own requests
CREATE POLICY "time_off_requests_insert_own" ON time_off_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending requests
CREATE POLICY "time_off_requests_update_own" ON time_off_requests
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

-- Admins can view all requests
CREATE POLICY "time_off_requests_select_admin" ON time_off_requests
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Admins can update all requests (approve/reject)
CREATE POLICY "time_off_requests_update_admin" ON time_off_requests
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- Admins can delete requests
CREATE POLICY "time_off_requests_delete_admin" ON time_off_requests
  FOR DELETE USING (public.is_admin(auth.uid()));

-- Add comments
COMMENT ON TABLE time_off_requests IS 'Employee time off requests for vacation, sick leave, etc.';
COMMENT ON COLUMN time_off_requests.type IS 'Type of time off: vacation, sick, personal, other';
COMMENT ON COLUMN time_off_requests.status IS 'Request status: pending, approved, rejected';
COMMENT ON COLUMN time_off_requests.approved_by IS 'Admin user who approved/rejected the request';
