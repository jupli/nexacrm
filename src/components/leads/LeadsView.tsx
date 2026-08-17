import React, { useState } from 'react';
import { Target, Plus, Search, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { Lead, Contact } from '../../types';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { updateLeadStatus } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';

interface LeadsViewProps {
  leads: Lead[];
  contacts: Contact[];
  onOpenAddLead: () => void;
  onRefresh: () => void;
}

export const LeadsView: React.FC<LeadsViewProps> = ({
  leads,
  contacts,
  onOpenAddLead,
  onRefresh,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const handleStatusUpdate = async (lead: Lead, status: Lead['status']) => {
    if (!profile) return;
    try {
      await updateLeadStatus(lead.id, status, lead.title, profile);
      success(`Lead "${lead.title}" status updated to ${status}`);
      onRefresh();
    } catch (err) {
      notifyError('Failed to update status');
    }
  };

  const filteredLeads = leads.filter((l) => {
    const matchesSearch =
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      (l.contactName && l.contactName.toLowerCase().includes(search.toLowerCase())) ||
      (l.source && l.source.toLowerCase().includes(search.toLowerCase()));

    const matchesFilter = filter === 'all' || l.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: Lead['status']) => {
    switch (status) {
      case 'new':
        return <Badge variant="primary">New</Badge>;
      case 'contacted':
        return <Badge variant="info">Contacted</Badge>;
      case 'qualified':
        return <Badge variant="success">Qualified</Badge>;
      case 'converted':
        return <Badge variant="purple">Converted</Badge>;
      case 'unqualified':
        return <Badge variant="default">Unqualified</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search leads by title, contact, source..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {['all', 'new', 'contacted', 'qualified', 'converted'].map((st) => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`text-xs px-2.5 py-1.5 rounded-lg font-medium capitalize whitespace-nowrap cursor-pointer ${
                  filter === st
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <Button size="sm" onClick={onOpenAddLead} leftIcon={<Plus className="w-3.5 h-3.5" />}>
            Add Lead
          </Button>
        </div>
      </div>

      {leads.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No leads yet"
          description="Start tracking your sales inquiries, prospects, and deal opportunities."
          actionLabel="+ Add Sales Lead"
          onAction={onOpenAddLead}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Lead Title</th>
                  <th className="py-3 px-4">Value</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {lead.title}
                      {lead.notes && (
                        <p className="text-[11px] text-slate-500 font-normal truncate max-w-xs">{lead.notes}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-indigo-600">
                      ${Number(lead.value).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {lead.contactName || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px]">
                        {lead.source || 'Inbound'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(lead.status)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusUpdate(lead, e.target.value as Lead['status'])}
                        className="text-xs border border-slate-200 rounded px-2 py-1 bg-white cursor-pointer"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="converted">Converted</option>
                        <option value="unqualified">Unqualified</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
