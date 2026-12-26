import { apiRequest } from './api'
import type { Opportunity } from './opportunities'

interface OpportunitiesResponse {
  opportunities?: Opportunity[]
  data?: Opportunity[]
}

export async function getStudentOpportunities(
  token: string,
): Promise<Opportunity[]> {
  const response = await apiRequest<
    Opportunity[] | OpportunitiesResponse
  >('/opportunities', {
    method: 'GET',
    token,
  })

  if (Array.isArray(response)) {
    return response
  }

  if (Array.isArray(response.opportunities)) {
    return response.opportunities
  }

  if (Array.isArray(response.data)) {
    return response.data
  }

  throw new Error('Invalid opportunities API response.')
}

export async function getStudentOpportunity(
  token: string,
  id: string,
): Promise<Opportunity> {
  return apiRequest<Opportunity>(`/opportunities/${id}`, {
    method: 'GET',
    token,
  })
}