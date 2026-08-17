import React, { useState } from 'react';
import { Target, DollarSign, User, FileText } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Lead, Contact } from '../../types';
import { createLead } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  onSuccess: (lead: Lead) => void;
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  contacts,
  onSuccess,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [source, setSource] = useState('Inbound');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [titleError, setTitleError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Lead title is required');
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
      const newLead = await createLead({
        organizationId: profile.organizationId,
        title: title.trim(),
        value: parseFloat(value) || 0,
        contactId: selectedContactId,
        contactName: selectedContact ? selectedContact.fullName : undefined,
        source,
        notes: notes.trim(),
        currentUser: profile,
      });

      success(`Lead "${newLead.title}" created successfully!`);
      onSuccess(newLead);
      resetForm();
      onClose();
    } catch (err: any) {
      console.error('Error adding lead:', err);
      notifyError('Failed to create lead.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setValue('');
    setSelectedContactId('');
    setSource('Inbound');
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
      title="Add New Sales Lead"
      description="Record a prospective deal or opportunity to start tracking pipeline value."
      maxWidth="md"
    >
      <form id="form-add-lead" onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="input-lead-title"
          label="Lead / Deal Name"
          placeholder="e.g. Enterprise Software License Q4"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError) setTitleError('');
          }}
          error={titleError}
          leftIcon={<Target className="w-4 h-4" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="input-lead-value"
            type="number"
            min="0"
            step="100"
            label="Estimated Value ($)"
            placeholder="5000"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            leftIcon={<DollarSign className="w-4 h-4" />}
          />
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Lead Source
            </label>
            <select
              id="select-lead-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 cursor-pointer"
            >
              <option value="Inbound">Inbound Inquiries</option>
              <option value="Outbound">Outbound Sales</option>
              <option value="Referral">Partner Referral</option>
              <option value="Website">Website Demo Request</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Associated Contact (Optional)
          </label>
          <select
            id="select-lead-contact"
            value={selectedContactId}
            onChange={(e) => setSelectedContactId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 cursor-pointer"
          >
            <option value="">-- Select Contact --</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName} {c.company ? `(${c.company})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Deal Details / Notes
          </label>
          <textarea
            id="textarea-lead-notes"
            rows={2}
            placeholder="Details about client needs, decision makers, timeframe..."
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
          <Button id="btn-submit-lead" type="submit" isLoading={loading}>
            Create Lead
          </Button>
        </div>
      </form>
    </Modal>
  );
};
