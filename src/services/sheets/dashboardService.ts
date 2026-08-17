import { apiRequest } from './sheetsClient';
import { DashboardStats, Contact, Lead, Opportunity, Task, Activity } from '../../types';

export interface DashboardResponse {
  stats: DashboardStats;
  contacts: Contact[];
  leads: Lead[];
  opportunities: Opportunity[];
  tasks: Task[];
  activities: Activity[];
}

export async function getDashboardData(organizationId: string): Promise<DashboardResponse> {
  const data = await apiRequest<DashboardResponse>(`/api/dashboard?organizationId=${encodeURIComponent(organizationId)}`);
  
  const contacts: Contact[] = (data.contacts || []).map((c: any) => ({
    ...c,
    status: c.status || 'lead',
    tags: Array.isArray(c.tags) ? c.tags : [],
  }));

  const leads: Lead[] = (data.leads || []).map((l: any) => ({
    ...l,
    title: l.name || l.title || 'Untitled Lead',
    value: Number(l.value) || 0,
    status: l.status || 'new',
  }));

  const opportunities: Opportunity[] = (data.opportunities || []).map((o: any) => ({
    ...o,
    title: o.name || o.title || 'Untitled Opportunity',
    stage: (o.stageId || o.stage || 'discovery') as Opportunity['stage'],
    value: Number(o.value) || 0,
  }));

  const tasks: Task[] = (data.tasks || []).map((t: any) => ({
    ...t,
    priority: t.priority || 'medium',
    status: t.status || 'pending',
    notes: t.description || t.notes,
  }));

  const activities: Activity[] = (data.activities || []).map((a: any) => ({
    ...a,
    type: a.type || 'contact_created',
    description: a.description || a.title || 'Activity recorded',
    performedBy: a.userId || 'user',
    performedByName: 'User',
    createdAt: a.createdAt || new Date().toISOString(),
  }));

  // Re-verify calculations strictly on client as well to guarantee consistency
  const totalContacts = contacts.length;
  const openLeads = leads.filter(
    (l) => l.status !== 'unqualified' && l.status !== 'converted'
  ).length;
  const openOpportunities = opportunities.filter(
    (o) => (o as any).status !== 'won' && (o as any).status !== 'lost' && o.stage !== 'won' && o.stage !== 'lost'
  ).length;
  const pipelineValue = opportunities
    .filter((o) => (o as any).status !== 'lost' && o.stage !== 'lost')
    .reduce((sum, opp) => sum + (Number(opp.value) || 0), 0);

  const stats: DashboardStats = {
    totalContacts,
    openLeads,
    openOpportunities,
    pipelineValue,
  };

  return {
    stats,
    contacts,
    leads,
    opportunities,
    tasks,
    activities,
  };
}
