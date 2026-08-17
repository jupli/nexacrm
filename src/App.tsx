import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ContactsList } from './components/contacts/ContactsList';
import { ContactDetailsModal } from './components/contacts/ContactDetailsModal';
import { AddContactModal } from './components/contacts/AddContactModal';
import { AddLeadModal } from './components/leads/AddLeadModal';
import { LeadsView } from './components/leads/LeadsView';
import { CreateTaskModal } from './components/tasks/CreateTaskModal';
import { TasksView } from './components/tasks/TasksView';
import { PipelineView } from './components/pipeline/PipelineView';
import { SettingsView } from './components/settings/SettingsView';
import { ModulePlaceholderView } from './components/layout/ModulePlaceholderView';
import {
  Contact,
  Lead,
  Opportunity,
  Task,
  Activity,
  DashboardStats,
  NavTab,
} from './types';
import {
  getDashboardData,
  deleteContact,
  toggleTaskStatus,
} from './services/crm/crmService';
import { Loader2, ShieldCheck } from 'lucide-react';

const AuthenticatedCRM: React.FC = () => {
  const { profile, organization } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  // Modals state
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // CRM Data state
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalContacts: 0,
    openLeads: 0,
    openOpportunities: 0,
    pipelineValue: 0,
  });
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  const loadCRMData = useCallback(async () => {
    if (!profile?.organizationId) return;
    setLoading(true);
    setDbError(null);
    try {
      const data = await getDashboardData(profile.organizationId);
      setStats(data.stats);
      setContacts(data.contacts);
      setLeads(data.leads);
      setOpportunities(data.opportunities);
      setTasks(data.tasks);
      setActivities(data.activities);
    } catch (err: any) {
      console.error('Error fetching CRM data:', err);
      const msg = err?.message || 'Unable to connect to CRM database.';
      setDbError(msg);
      notifyError(msg);
    } finally {
      setLoading(false);
    }
  }, [profile?.organizationId]);

  useEffect(() => {
    loadCRMData();
  }, [loadCRMData]);

  const handleDeleteContact = async (contactToDelete: Contact) => {
    if (!profile) return;
    try {
      await deleteContact(contactToDelete.id, contactToDelete.fullName, profile);
      success(`Contact "${contactToDelete.fullName}" deleted.`);
      setSelectedContact(null);
      loadCRMData();
    } catch (err) {
      notifyError('Failed to delete contact.');
    }
  };

  const handleToggleTask = async (task: Task) => {
    if (!profile) return;
    try {
      await toggleTaskStatus(task.id, task.status, task.title, profile);
      loadCRMData();
    } catch (err) {
      notifyError('Failed to update task.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans text-gray-900">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen min-w-0">
        <Header
          currentTab={currentTab}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenAddContact={() => setIsAddContactOpen(true)}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          onDataRefresh={loadCRMData}
          onNavigateTab={setCurrentTab}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {dbError && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm shrink-0">
                  !
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800">Database Connection Notice</h4>
                  <p className="text-xs text-amber-700 mt-0.5">{dbError}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setCurrentTab('settings')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  Configure Google Sheet
                </button>
                <button
                  onClick={loadCRMData}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {currentTab === 'dashboard' && (
            <DashboardPage
              stats={stats}
              contacts={contacts}
              leads={leads}
              opportunities={opportunities}
              tasks={tasks}
              activities={activities}
              loading={loading}
              onRefresh={loadCRMData}
              onOpenAddContact={() => setIsAddContactOpen(true)}
              onOpenAddLead={() => setIsAddLeadOpen(true)}
              onOpenCreateTask={() => setIsCreateTaskOpen(true)}
              onToggleTask={handleToggleTask}
              onNavigateTab={setCurrentTab}
            />
          )}

          {currentTab === 'contacts' && (
            <ContactsList
              contacts={contacts}
              loading={loading}
              onOpenAddContact={() => setIsAddContactOpen(true)}
              onSelectContact={(c) => setSelectedContact(c)}
              onDeleteContact={handleDeleteContact}
            />
          )}

          {currentTab === 'leads' && (
            <LeadsView
              leads={leads}
              contacts={contacts}
              onOpenAddLead={() => setIsAddLeadOpen(true)}
              onRefresh={loadCRMData}
            />
          )}

          {(currentTab === 'opportunities' || currentTab === 'pipeline') && (
            <PipelineView
              opportunities={opportunities}
              contacts={contacts}
              onRefresh={loadCRMData}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              onOpenCreateTask={() => setIsCreateTaskOpen(true)}
              onRefresh={loadCRMData}
            />
          )}

          {currentTab === 'settings' && <SettingsView />}

          {(currentTab === 'calendar' ||
            currentTab === 'conversations' ||
            currentTab === 'automation' ||
            currentTab === 'ai_assistant') && (
            <ModulePlaceholderView
              tab={currentTab}
              onNavigateToDashboard={() => setCurrentTab('dashboard')}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <AddContactModal
        isOpen={isAddContactOpen}
        onClose={() => setIsAddContactOpen(false)}
        onSuccess={() => loadCRMData()}
      />

      <AddLeadModal
        isOpen={isAddLeadOpen}
        onClose={() => setIsAddLeadOpen(false)}
        contacts={contacts}
        onSuccess={() => loadCRMData()}
      />

      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={() => setIsCreateTaskOpen(false)}
        contacts={contacts}
        onSuccess={() => loadCRMData()}
      />

      <ContactDetailsModal
        contact={selectedContact}
        isOpen={!!selectedContact}
        onClose={() => setSelectedContact(null)}
        onUpdated={() => loadCRMData()}
        onDelete={handleDeleteContact}
      />
    </div>
  );
};

export default function App() {
  const [route, setRoute] = useState<string>('/login');

  return (
    <NotificationProvider>
      <AuthProvider>
        <AppRouter route={route} onNavigate={setRoute} />
      </AuthProvider>
    </NotificationProvider>
  );
}

const AppRouter: React.FC<{ route: string; onNavigate: (r: string) => void }> = ({
  route,
  onNavigate,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-2xl mb-4 shadow-lg shadow-indigo-500/30 animate-pulse">
          N
        </div>
        <div className="flex items-center gap-2.5 text-sm text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          <span>Authenticating NexaCRM session...</span>
        </div>
      </div>
    );
  }

  // If user is authenticated, serve CRM App
  if (user) {
    return <AuthenticatedCRM />;
  }

  // Unauthenticated routing
  if (route === '/register') {
    return <RegisterPage onNavigate={onNavigate} />;
  }

  if (route === '/forgot-password') {
    return <ForgotPasswordPage onNavigate={onNavigate} />;
  }

  return <LoginPage onNavigate={onNavigate} />;
};
