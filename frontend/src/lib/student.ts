
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

export interface StudentProfile {
  id?: string
  user_id?: string
  full_name?: string
  email?: string
  enrollment_number: string
  branch: string
  semester: number | null
  cgpa: number | null
  passing_year: number | null
  phone: string
  skills: string[]
  github_url: string
  linkedin_url: string
  resume_url: string
  created_at?: string
  updated_at?: string
}

export type StudentProfileInput = Omit<
  StudentProfile,
  'id' | 'user_id' | 'full_name' | 'email' | 'created_at' | 'updated_at'
>

async function studentRequest<T>(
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

export async function getStudentProfile(token: string) {
  const result = await studentRequest<
    StudentProfile | { profile: StudentProfile }
  >('/students/profile', token)

  return 'profile' in result ? result.profile : result
}

export function saveStudentProfile(
  token: string,
  profile: StudentProfileInput,
) {
  return studentRequest<{ profile?: StudentProfile } | StudentProfile>(
    '/students/profile',
    token,
    {
      method: 'PUT',
      body: JSON.stringify(profile),
    },
  )
}