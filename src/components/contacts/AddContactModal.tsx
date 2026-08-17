import React, { useState } from 'react';
import { Tag, User, Mail, Phone, Building, Layers, FileText } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ContactStatus, Contact } from '../../types';
import { createContact } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';

interface AddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (contact: Contact) => void;
}

export const AddContactModal: React.FC<AddContactModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [source, setSource] = useState('Website');
  const [status, setStatus] = useState<ContactStatus>('lead');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['Inbound']);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [firstNameError, setFirstNameError] = useState('');

  const handleAddTag = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const clean = tagInput.trim();
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      setFirstNameError('First name is required');
      return;
    }
    setFirstNameError('');

    if (!profile?.organizationId) {
      notifyError('Organization not found. Please log in again.');
      return;
    }

    setLoading(true);
    try {
      const newContact = await createContact({
        organizationId: profile.organizationId,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        source,
        status,
        tags,
        notes: notes.trim(),
        currentUser: profile,
      });

      success(`Contact "${newContact.fullName}" created successfully!`);
      onSuccess(newContact);
      resetForm();
      onClose();
    } catch (err: any) {
      console.error('Error adding contact:', err);
      notifyError(err?.message || 'Unable to create contact. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setSource('Website');
    setStatus('lead');
    setTags(['Inbound']);
    setTagInput('');
    setNotes('');
    setFirstNameError('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Add New Contact"
      description="Create a new person or business contact scoped to your organization."
      maxWidth="lg"
    >
      <form id="form-add-contact" onSubmit={handleSubmit} className="space-y-4">
        {/* Name Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="input-contact-first-name"
            label="First Name"
            placeholder="e.g. Sarah"
            required
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              if (firstNameError) setFirstNameError('');
            }}
            error={firstNameError}
            leftIcon={<User className="w-4 h-4" />}
          />
          <Input
            id="input-contact-last-name"
            label="Last Name"
            placeholder="e.g. Jenkins"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="input-contact-email"
            type="email"
            label="Email Address"
            placeholder="sarah.jenkins@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
          />
          <Input
            id="input-contact-phone"
            type="tel"
            label="Phone Number"
            placeholder="+1 (555) 019-2834"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="w-4 h-4" />}
          />
        </div>

        {/* Company & Source */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="input-contact-company"
            label="Company Name"
            placeholder="Acme Technologies"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            leftIcon={<Building className="w-4 h-4" />}
          />
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Lead Source
            </label>
            <select
              id="select-contact-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 cursor-pointer"
            >
              <option value="Website">Website Form</option>
              <option value="Inbound">Inbound Call / Email</option>
              <option value="Cold Outreach">Cold Outreach</option>
              <option value="Referral">Client Referral</option>
              <option value="LinkedIn">LinkedIn / Social</option>
              <option value="Event">Conference / Event</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Lifecycle Status */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Lifecycle Status
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['lead', 'prospect', 'customer', 'inactive'] as ContactStatus[]).map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => setStatus(st)}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center capitalize transition-all cursor-pointer ${
                  status === st
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Tags & Segments
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  className="text-slate-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              id="input-contact-tag"
              type="text"
              placeholder="Add tag (e.g. VIP, Enterprise)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddTag}
            >
              Add
            </Button>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Initial Notes
          </label>
          <textarea
            id="textarea-contact-notes"
            rows={2}
            placeholder="Add background notes or context about this contact..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600"
          />
        </div>

        {/* Actions */}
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
          <Button
            id="btn-submit-contact"
            type="submit"
            isLoading={loading}
          >
            Save Contact
          </Button>
        </div>
      </form>
    </Modal>
  );
};
