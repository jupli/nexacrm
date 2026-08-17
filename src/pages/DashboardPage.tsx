import React from 'react';
import {
  Users,
  Target,
  BadgeDollarSign,
  DollarSign,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  Contact,
  Lead,
  Opportunity,
  Task,
  Activity,
  DashboardStats,
  NavTab,
} from '../types';
import { useAuth } from '../contexts/AuthContext';
import { KpiCard } from '../components/dashboard/KpiCard';
import { QuickActions } from '../components/dashboard/QuickActions';
import { RecentActivities } from '../components/dashboard/RecentActivities';
import { PipelineOverview } from '../components/dashboard/PipelineOverview';
import { TasksList } from '../components/dashboard/TasksList';
import { AiSalesAgentCard } from '../components/dashboard/AiSalesAgentCard';
import { Button } from '../components/ui/Button';

interface DashboardPageProps {
  stats: DashboardStats;
  contacts: Contact[];
  leads: Lead[];
  opportunities: Opportunity[];
  tasks: Task[];
  activities: Activity[];
  loading: boolean;
  onRefresh: () => void;
  onOpenAddContact: () => void;
  onOpenAddLead: () => void;
  onOpenCreateTask: () => void;
  onToggleTask: (task: Task) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  contacts,
  leads,
  opportunities,
  tasks,
  activities,
  loading,
  onRefresh,
  onOpenAddContact,
  onOpenAddLead,
  onOpenCreateTask,
  onToggleTask,
  onNavigateTab,
}) => {
  const { profile, organization } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const userName = profile?.displayName || profile?.email?.split('@')[0] || 'User';

  return (
    <div id="dashboard-main-view" className="space-y-8">
      {/* Top Welcome & Workspace Context Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              {getGreeting()}, {userName}
            </h2>
            <span className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Google Sheets Database</span>
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Real-time pipeline analytics and client management for <span className="font-semibold text-gray-800">{organization?.name || 'Main Workspace'}</span>.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0 w-full sm:w-auto">
          <Button
            id="btn-dashboard-refresh"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            isLoading={loading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>

          <Button
            id="btn-dashboard-add-contact"
            size="sm"
            onClick={onOpenAddContact}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Contact
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid (4 Columns on Desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          id="kpi-pipeline-value"
          title="Pipeline Value"
          value={loading ? '...' : `$${stats.pipelineValue.toLocaleString()}`}
          icon={DollarSign}
          subtitle="Sum of active opportunities"
          onClick={() => onNavigateTab('pipeline')}
        />
        <KpiCard
          id="kpi-total-contacts"
          title="Total Contacts"
          value={loading ? '...' : stats.totalContacts}
          icon={Users}
          subtitle={`${contacts.filter((c) => c.status === 'customer').length} active customers`}
          onClick={() => onNavigateTab('contacts')}
        />
        <KpiCard
          id="kpi-open-leads"
          title="Open Leads"
          value={loading ? '...' : stats.openLeads}
          icon={Target}
          subtitle={`${leads.filter((l) => l.status === 'new').length} new leads`}
          onClick={() => onNavigateTab('leads')}
        />
        <KpiCard
          id="kpi-open-opportunities"
          title="Deals in Pipeline"
          value={loading ? '...' : stats.openOpportunities}
          icon={BadgeDollarSign}
          subtitle="Active sales opportunities"
          onClick={() => onNavigateTab('opportunities')}
        />
      </div>

      {/* Quick Action Shortcuts */}
      <QuickActions
        onOpenAddContact={onOpenAddContact}
        onOpenAddLead={onOpenAddLead}
        onOpenCreateTask={onOpenCreateTask}
        onOpenAddOpportunity={() => onNavigateTab('pipeline')}
      />

      {/* Main 3-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Pipeline Overview + Recent Activities */}
        <div className="lg:col-span-2 space-y-8">
          <PipelineOverview
            opportunities={opportunities}
            onOpenAddOpportunity={() => onNavigateTab('pipeline')}
            onViewPipeline={() => onNavigateTab('pipeline')}
          />

          <RecentActivities activities={activities} loading={loading} />
        </div>

        {/* Right 1 Column: Tasks Due Today + AI Sales Agent Widget */}
        <div className="space-y-8">
          <TasksList
            tasks={tasks}
            onToggleTask={onToggleTask}
            onOpenCreateTask={onOpenCreateTask}
            loading={loading}
          />

          <AiSalesAgentCard onNavigateTab={onNavigateTab} />
        </div>
      </div>
    </div>
  );
};
