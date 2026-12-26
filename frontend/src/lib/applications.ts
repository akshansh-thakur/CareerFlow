import { apiRequest } from './api'
import type { Application } from './applications-types'

interface ApplicationsResponse {
  applications?: Application[]
  data?: Application[]
}

function extractApplications(
  response: Application[] | ApplicationsResponse,
): Application[] {
  if (Array.isArray(response)) return response
  if (Array.isArray(response.applications)) return response.applications
  if (Array.isArray(response.data)) return response.data

  throw new Error('Invalid applications API response.')
}

export async function applyToOpportunity(
  token: string,
  opportunityId: string,
) {
  return apiRequest<{ message: string; application_id: string }>(
    `/opportunities/${opportunityId}/applications`,
    { method: 'POST', token },
  )
}

export async function getMyApplications(
  token: string,
): Promise<Application[]> {
  const response = await apiRequest<
    Application[] | ApplicationsResponse
  >('/applications/me', { method: 'GET', token })

  return extractApplications(response)
}

export async function getApplicants(
  token: string,
  opportunityId: string,
): Promise<Application[]> {
  const response = await apiRequest<
    Application[] | ApplicationsResponse
  >(`/opportunities/${opportunityId}/applications`, {
    method: 'GET',
    token,
  })

  return extractApplications(response)
}

export async function updateApplicationStatus(
  token: string,
  applicationId: string,
  status: 'shortlisted' | 'rejected' | 'selected',
) {
  return apiRequest(
    `/applications/${applicationId}/status`,
    {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    },
  )
}