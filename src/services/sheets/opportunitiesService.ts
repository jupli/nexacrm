import { apiRequest } from './sheetsClient';
import { Opportunity } from '../../types';

export interface CreateOpportunityParams {
  organizationId: string;
  name: string;
  title?: string;
  contactId?: string;
  companyId?: string;
  pipelineId?: string;
  stageId?: string;
  stage?: Opportunity['stage'];
  value: number;
  status?: string;
  assignedTo?: string;
  expectedCloseDate?: string;
  notes?: string;
  userId?: string;
}

export async function getOpportunities(organizationId: string): Promise<Opportunity[]> {
  const opps = await apiRequest<Opportunity[]>(`/api/opportunities?organizationId=${encodeURIComponent(organizationId)}`);
  // Map stageId to stage if needed for UI compatibility
  return opps.map((o: any) => ({
    ...o,
    title: o.name || o.title,
    stage: (o.stageId || o.stage || 'discovery') as Opportunity['stage'],
    value: Number(o.value) || 0,
  }));
}

export async function createOpportunity(data: CreateOpportunityParams): Promise<Opportunity> {
  const payload = {
    ...data,
    name: data.name || data.title || 'Untitled Opportunity',
    stageId: data.stageId || data.stage || 'discovery',
  };
  const opp = await apiRequest<Opportunity>('/api/opportunities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    ...opp,
    title: (opp as any).name || opp.title,
    stage: ((opp as any).stageId || opp.stage || 'discovery') as Opportunity['stage'],
    value: Number(opp.value) || 0,
  };
}

export async function updateOpportunity(
  id: string,
  updates: Partial<Opportunity> & { name?: string; stageId?: string },
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  const payload = {
    ...updates,
  };
  if (updates.stage) {
    payload.stageId = updates.stage;
  }
  if (updates.title) {
    payload.name = updates.title;
  }
  return apiRequest<{ success: boolean; id: string }>(
    `/api/opportunities/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteOpportunity(
  id: string,
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  return apiRequest<{ success: boolean; id: string }>(
    `/api/opportunities/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'DELETE',
    }
  );
}
