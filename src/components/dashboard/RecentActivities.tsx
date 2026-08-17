import React from 'react';
import {
  UserPlus,
  Target,
  BadgeDollarSign,
  CheckSquare,
  Activity as ActivityIcon,
  Clock,
} from 'lucide-react';
import { Activity } from '../../types';
import { EmptyState } from '../ui/EmptyState';

interface RecentActivitiesProps {
  activities: Activity[];
  loading?: boolean;
}

export const RecentActivities: React.FC<RecentActivitiesProps> = ({
  activities,
  loading = false,
}) => {
  const getIconBadge = (type: Activity['type']) => {
    switch (type) {
      case 'contact_created':
      case 'contact_updated':
        return (
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <UserPlus className="w-4 h-4" />
          </div>
        );
      case 'lead_created':
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <Target className="w-4 h-4" />
          </div>
        );
      case 'opportunity_created':
      case 'opportunity_stage_changed':
        return (
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <BadgeDollarSign className="w-4 h-4" />
          </div>
        );
      case 'task_created':
      case 'task_completed':
        return (
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <CheckSquare className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 shrink-0">
            <ActivityIcon className="w-4 h-4" />
          </div>
        );
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 2) return 'Just now';
      if (diffMins < 60) return `${diffMins} minutes ago`;
      if (diffHours < 24) return `${diffHours} hours ago`;
      if (diffDays < 7) return `${diffDays} days ago`;
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  return (
    <div id="dashboard-recent-activities" className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-800 text-base">Recent Activities</h3>
          <p className="text-xs text-gray-500 mt-0.5">Audit log of real-time actions</p>
        </div>
      </div>

      {loading ? (
        <div className="p-5 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center space-x-4 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-gray-100" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-gray-100 rounded w-3/4" />
                <div className="h-2.5 bg-gray-100 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={ActivityIcon}
            title="No activities recorded yet"
            description="Your team's actions such as adding contacts, closing deals, and completing tasks will appear here in real time."
          />
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {activities.slice(0, 7).map((act) => (
            <div key={act.id} className="p-4 flex items-start space-x-4 hover:bg-gray-50/70 transition-colors">
              {getIconBadge(act.type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 leading-snug">
                  <span className="font-semibold text-gray-900 mr-1.5">{act.performedByName || 'System'}</span>
                  <span className="text-gray-700">{act.description}</span>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{formatTime(act.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
