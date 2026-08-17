// User & Organization Types
export type UserRole = 'owner' | 'admin' | 'manager' | 'sales' | 'viewer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  role: UserRole;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  plan?: string;
  settings?: {
    currency?: string;
    timezone?: string;
  };
}

// Contact Types
export type ContactStatus = 'lead' | 'prospect' | 'customer' | 'inactive';

export interface Contact {
  id: string;
  organizationId: string;
  firstName: string;
  lastName?: string;
  fullName: string;
  email?: string;
  phone?: string;
  company?: string;
  companyId?: string;
  source?: string;
  status: ContactStatus;
  tags?: string[];
  assignedTo?: string;
  assignedToName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  lastActivityAt?: string;
}

// Lead & Opportunity Types
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted';

export interface Lead {
  id: string;
  organizationId: string;
  contactId?: string;
  contactName?: string;
  title: string;
  value: number;
  status: LeadStatus;
  source?: string;
  assignedTo?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type OpportunityStage = 'discovery' | 'proposal' | 'negotiation' | 'won' | 'lost';

export interface Opportunity {
  id: string;
  organizationId: string;
  title: string;
  value: number;
  stage: OpportunityStage;
  contactId?: string;
  contactName?: string;
  probability?: number;
  expectedCloseDate?: string;
  assignedTo?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Task Types
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface Task {
  id: string;
  organizationId: string;
  title: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignedTo?: string;
  contactId?: string;
  contactName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Activity Log Types
export type ActivityType = 
  | 'contact_created' 
  | 'contact_updated' 
  | 'lead_created' 
  | 'opportunity_created' 
  | 'opportunity_stage_changed'
  | 'task_created' 
  | 'task_completed' 
  | 'note_added' 
  | 'email_sent' 
  | 'call_logged';

export interface Activity {
  id: string;
  organizationId: string;
  type: ActivityType;
  description: string;
  performedBy: string;
  performedByName: string;
  entityId?: string;
  entityType?: 'contact' | 'lead' | 'opportunity' | 'task' | 'organization';
  createdAt: string;
}

// Dashboard KPIs
export interface DashboardStats {
  totalContacts: number;
  openLeads: number;
  openOpportunities: number;
  pipelineValue: number;
}

// Navigation Item
export type NavTab = 
  | 'dashboard' 
  | 'contacts' 
  | 'leads' 
  | 'opportunities' 
  | 'pipeline' 
  | 'tasks' 
  | 'calendar' 
  | 'conversations' 
  | 'automation' 
  | 'ai_assistant' 
  | 'settings';
