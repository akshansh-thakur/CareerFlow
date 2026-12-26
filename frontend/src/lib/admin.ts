import type { User } from './api'

export interface AdminUser extends User {
  is_active: boolean
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

function getToken() {
  return sessionStorage.getItem('careerflow_access_token')
}

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  if (!token) throw new Error('You are not signed in. Please log in again.')

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status})`)
  return data as T
}

export function fetchAdminUsers() {
  return adminRequest<{ users: AdminUser[]; count: number }>('/admin/users')
}

export function updateUserRole(id: string, role: AdminUser['role']) {
  return adminRequest<{ message: string; role: string }>(`/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

export function updateUserStatus(id: string, isActive: boolean) {
  return adminRequest<{ message: string; is_active: boolean }>(`/admin/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active: isActive }),
  })
}
