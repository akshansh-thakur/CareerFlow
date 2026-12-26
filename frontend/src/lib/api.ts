const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

export type UserRole = 'student' | 'recruiter' | 'tpo' | 'admin'

export interface User {
  id: string
  full_name: string
  email: string
  role: UserRole
  created_at?: string
}

interface AuthResponse {
  message: string
  token: string
  expires_at: string
  user: User
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed (${response.status})`)
  }
  return payload as T
}

export function login(email: string, password: string) {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function register(fullName: string, email: string, password: string, role: 'student' | 'recruiter') {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ full_name: fullName, email, password, role }),
  })
}

export function getCurrentUser(token: string) {
  return request<{ user: User }>('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}
export function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...requestOptions } = options

  return request<T>(path, {
    ...requestOptions,
    headers: {
      ...(headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}