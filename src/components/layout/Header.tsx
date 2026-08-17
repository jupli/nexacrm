import React, { useState } from 'react';
import { Menu, Plus, Bell, Search, FileSpreadsheet, ExternalLink, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { NavTab } from '../../types';
import { getSheetsConfig } from '../../services/sheets/googleSheetsService';
import { GoogleSheetsManagerModal } from '../sheets/GoogleSheetsManagerModal';

interface HeaderProps {
  currentTab: NavTab;
  onToggleSidebar: () => void;
  onOpenAddContact: () => void;
  onOpenAddLead?: () => void;
  onOpenCreateTask?: () => void;
  onSearchChange?: (val: string) => void;
  searchQuery?: string;
  onDataRefresh?: () => void;
  onNavigateTab?: (tab: NavTab) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onToggleSidebar,
  onOpenAddContact,
  onSearchChange,
  searchQuery = '',
  onDataRefresh,
  onNavigateTab,
}) => {
  const { organization } = useAuth();
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const sheetsConfig = getSheetsConfig();

  const titleMap: Record<NavTab, string> = {
    dashboard: 'Dashboard',
    contacts: 'Contacts Directory',
    leads: 'Sales Leads',
    opportunities: 'Deals & Pipeline',
    pipeline: 'Sales Pipeline',
    tasks: 'Tasks & Follow-ups',
    calendar: 'Sales Calendar',
    conversations: 'Unified Inbox',
    automation: 'Automation Workflows',
    ai_assistant: 'AI Sales Assistant',
    settings: 'Organization Settings',
  };

  const quickNavTabs: { id: NavTab; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'contacts', label: 'Contacts' },
    { id: 'leads', label: 'Leads' },
    { id: 'pipeline', label: 'Pipeline' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'settings', label: 'Settings' },
  ];

  const isConnected = Boolean(
    sheetsConfig.accessToken && (!sheetsConfig.tokenExpiresAt || sheetsConfig.tokenExpiresAt > Date.now())
  );

  return (
    <>
      <header id="app-header" className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-2xs">
        <div className="h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left title & mobile menu toggle */}
          <div className="flex items-center space-x-3">
            <button
              id="btn-toggle-sidebar"
              onClick={onToggleSidebar}
              className="lg:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors font-medium text-xs cursor-pointer shadow-2xs"
              aria-label="Toggle Sidebar Menu"
            >
              <Menu className="w-4 h-4 text-indigo-600" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            <div>
              <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight truncate">
                {titleMap[currentTab] || 'Dashboard'}
              </h1>
              <p className="hidden sm:block text-[11px] text-gray-500 font-medium">
                {organization?.name || 'Workspace'}
              </p>
            </div>
          </div>

          {/* Center / Right Search and Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                id="global-search-input"
                type="text"
                placeholder="Search leads, deals, contacts..."
                value={searchQuery}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-sm rounded-lg pl-10 pr-4 py-1.5 w-48 lg:w-72 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>

            {/* Google Sheets Database Status Button */}
            <button
              onClick={() => setIsSheetsModalOpen(true)}
              className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                isConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/80 shadow-xs'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/80'
              }`}
              title="Manage Google Sheets Database Sync"
            >
              <FileSpreadsheet className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-600' : 'text-indigo-600'}`} />
              <span className="hidden md:inline">Google Sheets DB</span>
              {isConnected ? (
                <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200"></span>
              ) : (
                <span className="text-[10px] bg-indigo-200/70 text-indigo-800 px-1 py-0.2 rounded font-bold">Setup</span>
              )}
            </button>

            {/* Notification Bell */}
            <button
              id="header-notification-btn"
              className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg relative transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
            </button>

            {/* Primary Add Contact Action */}
            <Button
              id="header-btn-add-contact"
              size="sm"
              onClick={onOpenAddContact}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="bg-indigo-600 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs cursor-pointer"
            >
              <span className="hidden sm:inline">Add Contact</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        {/* Mobile / Tablet Horizontal Navigation Bar */}
        {onNavigateTab && (
          <div className="lg:hidden border-t border-gray-100 px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-gray-50/70">
            {quickNavTabs.map((t) => {
              const isActive = currentTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onNavigateTab(t.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-gray-600 bg-white border border-gray-200 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Google Sheets Modal */}
      <GoogleSheetsManagerModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        onDataChanged={onDataRefresh}
      />
    </>
  );
};
