import { apiRequest } from './sheetsClient';
import { Contact } from '../../types';

export interface CreateContactParams {
  organizationId: string;
  firstName: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  companyId?: string;
  source?: string;
  status: Contact['status'];
  tags?: string[];
  assignedTo?: string;
  notes?: string;
  userId?: string;
}

export async function getContacts(organizationId: string): Promise<Contact[]> {
  return apiRequest<Contact[]>(`/api/contacts?organizationId=${encodeURIComponent(organizationId)}`);
}

export async function getContactById(id: string, organizationId: string): Promise<Contact> {
  return apiRequest<Contact>(`/api/contacts/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`);
}

export async function createContact(data: CreateContactParams): Promise<Contact> {
  return apiRequest<Contact>('/api/contacts', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateContact(
  id: string,
  updates: Partial<Contact>,
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  return apiRequest<{ success: boolean; id: string }>(
    `/api/contacts/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(updates),
    }
  );
}

export async function deleteContact(
  id: string,
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  return apiRequest<{ success: boolean; id: string }>(
    `/api/contacts/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'DELETE',
    }
  );
}
