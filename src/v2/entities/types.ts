export type UUID = string

export type StaffProfile = {
  id: UUID
  user_id: UUID
  employee_number: string | null
  position: string | null
  department: 'Pool Services' | 'LPG Delivery' | 'Administration' | 'Management' | null
  email: string | null
  full_name: string | null
  phone?: string | null
  address?: string | null
  start_date?: string | null
  emergency_contact_name?: string | null
  emergency_contact_phone?: string | null
  bank_account_name?: string | null
  bank_bsb?: string | null
  bank_account_number?: string | null
  status: 'Active' | 'On Leave' | 'Inactive'
}

export type ReferenceDocument = {
  id: UUID
  title: string
  description: string | null
  file_url: string
  category: string | null
  is_public: boolean
  visible_to_all: boolean
  department_specific: string | null
  created_at: string
}

export type Document = {
  id: UUID
  user_id: UUID
  document_name: string
  document_type: 'Contract' | 'ID' | 'Tax Form' | 'License' | 'Certificate' | 'Medical' | 'Insurance' | 'Other'
  file_url: string
  expiry_date: string | null
  notes: string | null
  user_name?: string
  created_at: string
  staff_profiles?: {
    full_name: string | null
    email: string | null
  } | null
}

export type TimeEntry = {
  id: UUID
  user_id: UUID
  clock_in: string
  clock_out: string | null
  total_hours: number | null
  notes: string | null
  user_name?: string
  created_at: string
}

export type TrainingRecord = {
  id: UUID
  user_id: UUID
  training_name: string
  training_type: 'License' | 'Certification' | 'Course' | 'Safety Training' | 'On-the-job Training' | 'Other'
  provider: string | null
  completion_date: string
  expiry_date: string | null
  certificate_number: string | null
  file_url: string | null
  certificate_url?: string | null
  notes: string | null
  description?: string | null
  status?: 'Completed' | 'In Progress' | 'Pending'
  user_name?: string
  created_at: string
}
