import React, { useState } from 'react';
import { Plus, DollarSign, ArrowRight, CheckCircle, XCircle, Kanban, Building2 } from 'lucide-react';
import { Opportunity, OpportunityStage, Contact } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { createOpportunity, updateOpportunityStage } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { EmptyState } from '../ui/EmptyState';

interface PipelineViewProps {
  opportunities: Opportunity[];
  contacts: Contact[];
  onRefresh: () => void;
}

export const PipelineView: React.FC<PipelineViewProps> = ({
  opportunities,
  contacts,
  onRefresh,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState<OpportunityStage>('discovery');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [loading, setLoading] = useState(false);

  const columns: { id: OpportunityStage; label: string; color: string; border: string }[] = [
    { id: 'discovery', label: '1. Discovery & Needs', color: 'bg-sky-500', border: 'border-sky-200' },
    { id: 'proposal', label: '2. Proposal Sent', color: 'bg-indigo-500', border: 'border-indigo-200' },
    { id: 'negotiation', label: '3. In Negotiation', color: 'bg-amber-500', border: 'border-amber-200' },
    { id: 'won', label: '4. Closed Won', color: 'bg-emerald-500', border: 'border-emerald-200' },
    { id: 'lost', label: '5. Closed Lost', color: 'bg-slate-400', border: 'border-slate-200' },
  ];

  const handleStageChange = async (opp: Opportunity, nextStage: OpportunityStage) => {
    if (!profile) return;
    try {
      await updateOpportunityStage(opp.id, nextStage, opp.title, profile);
      success(`Moved "${opp.title}" to ${nextStage}`);
      onRefresh();
    } catch (err) {
      notifyError('Failed to change stage');
    }
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !profile?.organizationId) return;

    const contact = contacts.find((c) => c.id === selectedContactId);

    setLoading(true);
    try {
      await createOpportunity({
        organizationId: profile.organizationId,
        title: title.trim(),
        value: parseFloat(value) || 0,
        stage,
        contactId: selectedContactId,
        contactName: contact ? contact.fullName : undefined,
        currentUser: profile,
      });

      success(`Deal "${title}" added to pipeline!`);
      setTitle('');
      setValue('');
      setIsAddOpen(false);
      onRefresh();
    } catch (err) {
      notifyError('Failed to create opportunity');
    } finally {
      setLoading(false);
    }
  };

  const totalActiveValue = opportunities
    .filter((o) => o.stage !== 'lost')
    .reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">Interactive Deal Pipeline</h2>
          <p className="text-xs text-slate-500">
            Total Pipeline Value: <strong className="text-slate-900">${totalActiveValue.toLocaleString()}</strong> across{' '}
            <strong>{opportunities.length}</strong> opportunities
          </p>
        </div>

        <Button
          id="btn-pipeline-add-deal"
          size="sm"
          onClick={() => setIsAddOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add Opportunity
        </Button>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 overflow-x-auto pb-4">
        {columns.map((col) => {
          const colOpps = opportunities.filter((o) => o.stage === col.id);
          const colValue = colOpps.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

          return (
            <div
              key={col.id}
              className="bg-slate-50/80 rounded-xl border border-slate-200/90 p-3 flex flex-col min-h-[450px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full ${col.color}`} />
                  <h3 className="text-xs font-bold text-slate-800 truncate">{col.label}</h3>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                  {colOpps.length}
                </span>
              </div>

              <div className="text-[11px] font-semibold text-slate-500 mb-2">
                ${colValue.toLocaleString()}
              </div>

              {/* Cards list */}
              <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[550px] pr-0.5">
                {colOpps.length === 0 ? (
                  <div className="h-24 flex items-center justify-center border border-dashed border-slate-200 rounded-lg text-[11px] text-slate-400 text-center px-2">
                    No deals in this stage
                  </div>
                ) : (
                  colOpps.map((opp) => (
                    <div
                      key={opp.id}
                      className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs hover:shadow-xs transition-shadow"
                    >
                      <h4 className="text-xs font-bold text-slate-900 leading-snug">{opp.title}</h4>
                      <div className="text-sm font-extrabold text-indigo-600 mt-1">
                        ${Number(opp.value).toLocaleString()}
                      </div>

                      {opp.contactName && (
                        <p className="text-[11px] text-slate-500 mt-1.5 truncate">
                          Client: <span className="font-semibold text-slate-700">{opp.contactName}</span>
                        </p>
                      )}

                      {/* Stage transition buttons */}
                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px]">
                        {col.id !== 'discovery' && (
                          <button
                            onClick={() => {
                              const prevIdx = columns.findIndex((c) => c.id === col.id) - 1;
                              if (prevIdx >= 0) handleStageChange(opp, columns[prevIdx].id);
                            }}
                            className="text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
                          >
                            ← Prev
                          </button>
                        )}
                        <span className="flex-1" />
                        {col.id !== 'won' && col.id !== 'lost' && (
                          <button
                            onClick={() => {
                              const nextIdx = columns.findIndex((c) => c.id === col.id) + 1;
                              if (nextIdx < columns.length) handleStageChange(opp, columns[nextIdx].id);
                            }}
                            className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                          >
                            <span>Next</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {col.id !== 'won' && (
                          <button
                            onClick={() => handleStageChange(opp, 'won')}
                            title="Mark as Won"
                            className="text-emerald-600 hover:text-emerald-800 p-0.5 rounded hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Opportunity Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Deal to Pipeline"
        description="Track estimated value and pipeline milestone."
      >
        <form onSubmit={handleCreateOpportunity} className="space-y-4">
          <Input
            label="Deal Title"
            required
            placeholder="e.g. Annual Enterprise Subscription"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              label="Deal Value ($)"
              required
              placeholder="10000"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as OpportunityStage)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
              >
                <option value="discovery">Discovery</option>
                <option value="proposal">Proposal Sent</option>
                <option value="negotiation">Negotiation</option>
                <option value="won">Closed Won</option>
                <option value="lost">Closed Lost</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Contact / Client
            </label>
            <select
              value={selectedContactId}
              onChange={(e) => setSelectedContactId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
            >
              <option value="">-- Optional: Link Contact --</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} {c.company ? `(${c.company})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={loading}>
              Save Opportunity
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
