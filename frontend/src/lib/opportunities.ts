const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

export type JobType = 'internship' | 'full_time' | 'part_time' | 'contract'
export type WorkMode = 'onsite' | 'remote' | 'hybrid'
export type OpportunityStatus = 'draft' | 'open' | 'closed'

export interface Opportunity {
  id: string
  created_by: string
  company_name: string
  job_title: string
  description: string
  location: string
  job_type: JobType
  work_mode: WorkMode
  salary_min: number | null
  salary_max: number | null
  min_cgpa: number | null
  eligible_branches: string[]
  eligible_passing_years: number[]
  required_skills: string[]
  application_deadline: string
  status: OpportunityStatus
  created_at: string
  updated_at: string
}

export interface OpportunityInput {
  company_name: string
  job_title: string
  description: string
  location: string
  job_type: JobType
  work_mode: WorkMode
  salary_min: number | null
  salary_max: number | null
  min_cgpa: number | null
  eligible_branches: string[]
  eligible_passing_years: number[]
  required_skills: string[]
  application_deadline: string
}

async function request<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed (${response.status})`)
  }

  return payload as T
}

export async function getOpportunities(token: string) {
  const result = await request<{ opportunities: Opportunity[] }>(
    '/opportunities',
    token,
  )

  return result.opportunities
}

export async function createOpportunity(
  token: string,
  input: OpportunityInput,
) {
  return request<{ message: string; opportunity: Opportunity }>(
    '/opportunities',
    token,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  )
}

export async function updateOpportunity(
  token: string,
  id: string,
  input: OpportunityInput,
) {
  return request<{ message: string; opportunity: Opportunity }>(
    `/opportunities/${id}`,
    token,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
  )
}

export async function updateOpportunityStatus(
  token: string,
  id: string,
  status: OpportunityStatus,
) {
  return request<{ message: string; opportunity: Opportunity }>(
    `/opportunities/${id}/status`,
    token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  )
}