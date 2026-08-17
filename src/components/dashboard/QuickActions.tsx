import React from 'react';
import { UserPlus, Target, CheckSquare } from 'lucide-react';
import { Card } from '../ui/Card';

interface QuickActionsProps {
  onOpenAddContact: () => void;
  onOpenAddLead: () => void;
  onOpenCreateTask: () => void;
  onOpenAddOpportunity?: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onOpenAddContact,
  onOpenAddLead,
  onOpenCreateTask,
}) => {
  return (
    <Card
      id="dashboard-quick-actions"
      title="Quick Actions"
      subtitle="Rapidly record leads, clients, and execution items"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          id="btn-quick-add-contact"
          onClick={onOpenAddContact}
          className="flex items-center space-x-3 p-3.5 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-indigo-50/40 hover:border-indigo-200 transition-all text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-2xs">
            <UserPlus className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-800 group-hover:text-indigo-700 truncate">Add Contact</p>
            <p className="text-[11px] text-gray-500 truncate">Create new contact or client</p>
          </div>
        </button>

        <button
          id="btn-quick-add-lead"
          onClick={onOpenAddLead}
          className="flex items-center space-x-3 p-3.5 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-emerald-50/40 hover:border-emerald-200 transition-all text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-2xs">
            <Target className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-800 group-hover:text-emerald-700 truncate">Add Lead</p>
            <p className="text-[11px] text-gray-500 truncate">Capture incoming inquiry</p>
          </div>
        </button>

        <button
          id="btn-quick-create-task"
          onClick={onOpenCreateTask}
          className="flex items-center space-x-3 p-3.5 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-amber-50/40 hover:border-amber-200 transition-all text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-2xs">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-800 group-hover:text-amber-800 truncate">Create Task</p>
            <p className="text-[11px] text-gray-500 truncate">Schedule follow-up reminder</p>
          </div>
        </button>
      </div>
    </Card>
  );
};
