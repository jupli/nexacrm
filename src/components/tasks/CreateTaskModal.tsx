import React, { useState } from 'react';
import { CheckSquare, Calendar, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Task, Contact } from '../../types';
import { createTask } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  onSuccess: (task: Task) => void;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  contacts,
  onSuccess,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [titleError, setTitleError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Task description is required');
      return;
    }
    setTitleError('');

    if (!profile?.organizationId) {
      notifyError('Organization profile required.');
      return;
    }

    const selectedContact = contacts.find((c) => c.id === selectedContactId);

    setLoading(true);
    try {
      const newTask = await createTask({
        organizationId: profile.organizationId,
        title: title.trim(),
        dueDate,
        priority,
        contactId: selectedContactId,
        contactName: selectedContact ? selectedContact.fullName : undefined,
        notes: notes.trim(),
        currentUser: profile,
      });

      success(`Task "${newTask.title}" scheduled!`);
      onSuccess(newTask);
      resetForm();
      onClose();
    } catch (err: any) {
      console.error('Error creating task:', err);
      notifyError('Failed to create task.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDueDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    setPriority('medium');
    setSelectedContactId('');
    setNotes('');
    setTitleError('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Create Follow-up Task"
      description="Assign actionable sales reminders and client follow-ups."
      maxWidth="md"
    >
      <form id="form-create-task" onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="input-task-title"
          label="Task Action / Summary"
          placeholder="e.g. Call client regarding proposal feedback"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError) setTitleError('');
          }}
          error={titleError}
          leftIcon={<CheckSquare className="w-4 h-4" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="input-task-due-date"
            type="date"
            label="Due Date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            leftIcon={<Calendar className="w-4 h-4" />}
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Priority
            </label>
            <select
              id="select-task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Task['priority'])}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 cursor-pointer"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Related Contact (Optional)
          </label>
          <select
            id="select-task-contact"
            value={selectedContactId}
            onChange={(e) => setSelectedContactId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 cursor-pointer"
          >
            <option value="">-- Not linked to specific contact --</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName} {c.company ? `(${c.company})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Additional Instructions
          </label>
          <textarea
            id="textarea-task-notes"
            rows={2}
            placeholder="Provide context or links for this task..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetForm();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button id="btn-submit-task" type="submit" isLoading={loading}>
            Save Task
          </Button>
        </div>
      </form>
    </Modal>
  );
};
