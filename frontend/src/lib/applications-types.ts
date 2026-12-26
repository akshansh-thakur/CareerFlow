export interface Application {
  id: string
  opportunity_id: string
  student_id: string
  student_name: string
  student_email: string
  company_name: string
  job_title: string
  status: 'applied' | 'shortlisted' | 'rejected' | 'selected' | 'withdrawn'
  applied_at: string
  updated_at: string
}