import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Users,
  Mail,
  Phone,
  Building,
  MoreVertical,
  Trash2,
  Edit,
  Eye,
  Tag as TagIcon,
  ChevronRight,
} from 'lucide-react';
import { Contact, ContactStatus } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

interface ContactsListProps {
  contacts: Contact[];
  onOpenAddContact: () => void;
  onSelectContact: (contact: Contact) => void;
  onDeleteContact: (contact: Contact) => void;
  loading?: boolean;
}

export const ContactsList: React.FC<ContactsListProps> = ({
  contacts,
  onOpenAddContact,
  onSelectContact,
  onDeleteContact,
  loading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contact.email && contact.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (contact.company && contact.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (contact.phone && contact.phone.includes(searchQuery)) ||
      (contact.tags && contact.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: ContactStatus) => {
    switch (status) {
      case 'lead':
        return <Badge variant="primary">Lead</Badge>;
      case 'prospect':
        return <Badge variant="warning">Prospect</Badge>;
      case 'customer':
        return <Badge variant="success">Customer</Badge>;
      case 'inactive':
        return <Badge variant="default">Inactive</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div id="contacts-view-container" className="space-y-4">
      {/* Header controls bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="contacts-search-input"
              type="text"
              placeholder="Search by name, email, company, tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Filter Chips */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {['all', 'lead', 'prospect', 'customer', 'inactive'].map((status) => (
              <button
                key={status}
                id={`filter-contact-${status}`}
                onClick={() => setStatusFilter(status)}
                className={`text-xs px-2.5 py-1.5 rounded-lg font-medium capitalize whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-gray-900 text-white font-semibold'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status} {status === 'all' ? `(${contacts.length})` : ''}
              </button>
            ))}
          </div>

          <Button
            id="btn-contacts-add-new"
            size="sm"
            onClick={onOpenAddContact}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Contact
          </Button>
        </div>
      </div>

      {/* Main Table / Data View */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-100" />
                <div className="space-y-1.5">
                  <div className="h-3.5 bg-gray-100 rounded w-32" />
                  <div className="h-2.5 bg-gray-100 rounded w-24" />
                </div>
              </div>
              <div className="h-6 bg-gray-100 rounded w-16" />
            </div>
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No contacts yet"
          description="Add your first contact to start building your relationship database and tracking leads."
          actionLabel="+ Add First Contact"
          onAction={onOpenAddContact}
        />
      ) : filteredContacts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-sm font-semibold text-gray-700">No matching contacts found</p>
          <p className="text-xs text-gray-500 mt-1">Try clearing your search query or filters</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-3 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/75 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Source & Tags</th>
                  <th className="py-3 px-4">Last Activity</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    id={`contact-row-${contact.id}`}
                    onClick={() => onSelectContact(contact)}
                    className="hover:bg-gray-50/80 transition-colors cursor-pointer group"
                  >
                    {/* Name and email */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0 border border-indigo-100">
                          {getInitials(contact.fullName)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                            {contact.fullName}
                          </p>
                          <div className="flex items-center gap-2 text-gray-500 text-[11px] truncate">
                            {contact.email && (
                              <span className="flex items-center gap-1">
                                <Mail className="w-3 h-3 text-gray-400" />
                                {contact.email}
                              </span>
                            )}
                            {contact.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-gray-400" />
                                {contact.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Company */}
                    <td className="py-3.5 px-4 text-gray-700">
                      {contact.company ? (
                        <div className="flex items-center gap-1.5 font-medium">
                          <Building className="w-3.5 h-3.5 text-gray-400" />
                          <span>{contact.company}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {getStatusBadge(contact.status)}
                    </td>

                    {/* Source & Tags */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap items-center gap-1 max-w-xs">
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-medium border border-gray-200">
                          {contact.source || 'Direct'}
                        </span>
                        {contact.tags?.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-gray-500 text-[11px]">
                      {new Date(contact.lastActivityAt || contact.createdAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          id={`btn-view-contact-${contact.id}`}
                          onClick={() => onSelectContact(contact)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-delete-contact-${contact.id}`}
                          onClick={() => onDeleteContact(contact)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Contact"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing <strong>{filteredContacts.length}</strong> of <strong>{contacts.length}</strong> contacts
            </span>
            <span className="text-[11px] text-gray-400">Workspace Scoped Data</span>
          </div>
        </div>
      )}
    </div>
  );
};
