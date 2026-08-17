import React, { useState, useEffect } from 'react';
import {
  Mail,
  Phone,
  Building,
  Calendar,
  Tag as TagIcon,
  Clock,
  Trash2,
  Save,
  CheckCircle2,
  User,
} from 'lucide-react';
import { Contact, ContactStatus } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { updateContact } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';

interface ContactDetailsModalProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
  onDelete: (contact: Contact) => void;
}

export const ContactDetailsModal: React.FC<ContactDetailsModalProps> = ({
  contact,
  isOpen,
  onClose,
  onUpdated,
  onDelete,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [status, setStatus] = useState<ContactStatus>('lead');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (contact) {
      setStatus(contact.status);
      setEmail(contact.email || '');
      setPhone(contact.phone || '');
      setCompany(contact.company || '');
      setNotes(contact.notes || '');
      setIsEditing(false);
    }
  }, [contact]);

  if (!contact) return null;

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateContact(
        contact.id,
        {
          status,
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          notes: notes.trim(),
        },
        profile
      );
      success(`Contact "${contact.fullName}" updated successfully.`);
      setIsEditing(false);
      onUpdated();
    } catch (err: any) {
      console.error('Error updating contact:', err);
      notifyError('Failed to update contact. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={contact.fullName}
      description={`Contact profile • Created ${new Date(contact.createdAt).toLocaleDateString()}`}
      maxWidth="lg"
    >
      <div id="contact-details-modal-body" className="space-y-5">
        {/* Status bar */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Status:</span>
            {isEditing ? (
              <select
                id="select-edit-contact-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContactStatus)}
                className="text-xs font-semibold rounded-md border border-slate-300 bg-white px-2 py-1 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="lead">Lead</option>
                <option value="prospect">Prospect</option>
                <option value="customer">Customer</option>
                <option value="inactive">Inactive</option>
              </select>
            ) : (
              <Badge variant={status === 'customer' ? 'success' : status === 'prospect' ? 'warning' : 'primary'}>
                {status.toUpperCase()}
              </Badge>
            )}
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span className="font-medium">Source:</span>
            <span className="font-semibold text-slate-700">{contact.source || 'Direct'}</span>
          </div>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Email Address
            </label>
            {isEditing ? (
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
              />
            ) : (
              <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                {contact.email || <span className="text-slate-400 italic">No email</span>}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Phone Number
            </label>
            {isEditing ? (
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />
            ) : (
              <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                {contact.phone || <span className="text-slate-400 italic">No phone</span>}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Company
            </label>
            {isEditing ? (
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                leftIcon={<Building className="w-4 h-4" />}
              />
            ) : (
              <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
                <Building className="w-4 h-4 text-slate-400" />
                {contact.company || <span className="text-slate-400 italic">No company</span>}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Assigned To
            </label>
            <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              {contact.assignedToName || 'Current User'}
            </p>
          </div>
        </div>

        {/* Tags */}
        {contact.tags && contact.tags.length > 0 && (
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {contact.tags.map((t) => (
                <span
                  key={t}
                  className="text-xs px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100"
                >
                  #{t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Notes & Interaction Log
          </label>
          {isEditing ? (
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600"
              placeholder="Add contact notes..."
            />
          ) : (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
              {contact.notes || <span className="text-slate-400 italic">No notes recorded yet.</span>}
            </div>
          )}
        </div>

        {/* Footer controls */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => {
              onDelete(contact);
              onClose();
            }}
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Delete
          </Button>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  isLoading={saving}
                  onClick={handleSave}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                Edit Contact
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
