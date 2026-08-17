import { apiRequest } from './sheetsClient';
import { Task } from '../../types';

export interface CreateTaskParams {
  organizationId: string;
  title: string;
  description?: string;
  notes?: string;
  assignedTo?: string;
  contactId?: string;
  opportunityId?: string;
  dueDate?: string;
  priority: Task['priority'];
  status?: Task['status'];
}

export async function getTasks(organizationId: string): Promise<Task[]> {
  const tasks = await apiRequest<Task[]>(`/api/tasks?organizationId=${encodeURIComponent(organizationId)}`);
  return tasks.map((t: any) => ({
    ...t,
    notes: t.description || t.notes,
  }));
}

export async function createTask(data: CreateTaskParams): Promise<Task> {
  const payload = {
    ...data,
    description: data.description || data.notes || '',
  };
  const task = await apiRequest<Task>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    ...task,
    notes: (task as any).description || task.notes,
  };
}

export async function updateTask(
  id: string,
  updates: Partial<Task> & { description?: string },
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  const payload = {
    ...updates,
  };
  if (updates.notes) {
    payload.description = updates.notes;
  }
  return apiRequest<{ success: boolean; id: string }>(
    `/api/tasks/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteTask(
  id: string,
  organizationId: string
): Promise<{ success: boolean; id: string }> {
  return apiRequest<{ success: boolean; id: string }>(
    `/api/tasks/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(organizationId)}`,
    {
      method: 'DELETE',
    }
  );
}
