import {
  Contact,
  Lead,
  Opportunity,
  Task,
  Activity,
  DashboardStats,
  UserProfile,
} from '../../types';
import * as contactsService from '../sheets/contactsService';
import * as leadsService from '../sheets/leadsService';
import * as opportunitiesService from '../sheets/opportunitiesService';
import * as tasksService from '../sheets/tasksService';
import * as dashboardService from '../sheets/dashboardService';

export interface CreateContactInput {
  organizationId: string;
  firstName: string;
  lastName?: string;
  email?: string;
  phone?: string;
  company?: string;
  companyId?: string;
  source?: string;
  status: Contact['status'];
  tags?: string[];
  assignedTo?: string;
  notes?: string;
  currentUser: UserProfile;
}

export interface CreateLeadInput {
  organizationId: string;
  title: string;
  value: number;
  contactId?: string;
  contactName?: string;
  source?: string;
  status?: Lead['status'];
  assignedTo?: string;
  notes?: string;
  currentUser: UserProfile;
}

export interface CreateOpportunityInput {
  organizationId: string;
  title: string;
  value: number;
  stage: Opportunity['stage'];
  contactId?: string;
  contactName?: string;
  probability?: number;
  expectedCloseDate?: string;
  assignedTo?: string;
  notes?: string;
  currentUser: UserProfile;
}

export interface CreateTaskInput {
  organizationId: string;
  title: string;
  dueDate?: string;
  priority: Task['priority'];
  contactId?: string;
  contactName?: string;
  notes?: string;
  currentUser: UserProfile;
}

/* =========================================================================
   CONTACTS (Google Sheets)
   ========================================================================= */

export async function createContact(input: CreateContactInput): Promise<Contact> {
  return contactsService.createContact({
    organizationId: input.organizationId,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    phone: input.phone,
    companyId: input.companyId,
    source: input.source,
    status: input.status,
    tags: input.tags,
    assignedTo: input.assignedTo || input.currentUser.uid,
    notes: input.notes,
    userId: input.currentUser.uid,
  });
}

export async function getContacts(organizationId: string): Promise<Contact[]> {
  return contactsService.getContacts(organizationId);
}

export async function updateContact(
  contactId: string,
  updates: Partial<Contact>,
  user: UserProfile
): Promise<void> {
  await contactsService.updateContact(contactId, updates, user.organizationId);
}

export async function deleteContact(
  contactId: string,
  _contactName: string,
  user: UserProfile
): Promise<void> {
  await contactsService.deleteContact(contactId, user.organizationId);
}

/* =========================================================================
   LEADS (Google Sheets)
   ========================================================================= */

export async function createLead(input: CreateLeadInput): Promise<Lead> {
  return leadsService.createLead({
    organizationId: input.organizationId,
    name: input.title,
    title: input.title,
    value: input.value,
    contactId: input.contactId,
    source: input.source,
    status: input.status || 'new',
    assignedTo: input.assignedTo || input.currentUser.uid,
    notes: input.notes,
  });
}

export async function getLeads(organizationId: string): Promise<Lead[]> {
  return leadsService.getLeads(organizationId);
}

export async function updateLeadStatus(
  leadId: string,
  status: Lead['status'],
  _leadTitle: string,
  user: UserProfile
): Promise<void> {
  await leadsService.updateLead(leadId, { status }, user.organizationId);
}

/* =========================================================================
   OPPORTUNITIES (Google Sheets)
   ========================================================================= */

export async function createOpportunity(input: CreateOpportunityInput): Promise<Opportunity> {
  return opportunitiesService.createOpportunity({
    organizationId: input.organizationId,
    name: input.title,
    title: input.title,
    value: input.value,
    stage: input.stage,
    stageId: input.stage,
    contactId: input.contactId,
    expectedCloseDate: input.expectedCloseDate,
    assignedTo: input.assignedTo || input.currentUser.uid,
    notes: input.notes,
    userId: input.currentUser.uid,
  });
}

export async function getOpportunities(organizationId: string): Promise<Opportunity[]> {
  return opportunitiesService.getOpportunities(organizationId);
}

export async function updateOpportunityStage(
  opportunityId: string,
  stage: Opportunity['stage'],
  _title: string,
  user: UserProfile
): Promise<void> {
  await opportunitiesService.updateOpportunity(
    opportunityId,
    { stage, stageId: stage },
    user.organizationId
  );
}

/* =========================================================================
   TASKS (Google Sheets)
   ========================================================================= */

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return tasksService.createTask({
    organizationId: input.organizationId,
    title: input.title,
    dueDate: input.dueDate,
    priority: input.priority,
    contactId: input.contactId,
    notes: input.notes,
  });
}

export async function getTasks(organizationId: string): Promise<Task[]> {
  return tasksService.getTasks(organizationId);
}

export async function toggleTaskStatus(
  taskId: string,
  currentStatus: Task['status'],
  _title: string,
  user: UserProfile
): Promise<Task['status']> {
  const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
  await tasksService.updateTask(taskId, { status: newStatus }, user.organizationId);
  return newStatus;
}

export async function deleteTask(taskId: string, user?: UserProfile): Promise<void> {
  await tasksService.deleteTask(taskId, user?.organizationId || 'org_default');
}

/* =========================================================================
   DASHBOARD STATS & RECENT DATA (Google Sheets)
   ========================================================================= */

export async function getDashboardData(organizationId: string) {
  return dashboardService.getDashboardData(organizationId);
}
