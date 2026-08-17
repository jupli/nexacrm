import { apiRequest } from './sheetsClient';
import { Lead } from '../../types';

export interface CreateLeadParams {
  organizationId: string;
  name: string;
  title?: string;
  contactId?: string;
  email?: string;
  phone?: string;
  source?: string;
  status: Lead['status'];
  score?: number;
  assignedTo?: string;
  pipelineId?: string;
  stageId?: string;
  value: number;
  notes?: string;
}

export async function getLeads(organizationId: string): Promise<Lead[]> {
  return apiRequest<Lead[]>(`/api/leads?organizationId=${encodeURIComponent(organizationId)}`);
}

export async function createLead(data: CreateLeadParams): Promise<Lead> {
  return apiRequest<Lead>('/api/leads', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateLead(
  id: string,
  updates: Partial<Lead>,
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  return apiRequest<{ success: boolean; id: string }>(
    `/api/leads/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(updates),
    }
  );
}

export async function deleteLead(
  id: string,
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  return apiRequest<{ success: boolean; id: string }>(
    `/api/leads/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'DELETE',
    }
  );
}
