import React from 'react';
import {
  LayoutDashboard,
  Users,
  Target,
  BadgeDollarSign,
  Kanban,
  CheckSquare,
  Calendar,
  MessageSquare,
  Zap,
  Sparkles,
  Settings,
  LogOut,
  Building2,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import { NavTab } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isOpen,
  onCloseMobile,
}) => {
  const { profile, organization, logout } = useAuth();

  const navItems: { id: NavTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'leads', label: 'Leads', icon: Target },
    { id: 'opportunities', label: 'Opportunities', icon: BadgeDollarSign },
    { id: 'pipeline', label: 'Pipeline', icon: Kanban },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar, badge: 'Soon' },
    { id: 'conversations', label: 'Conversations', icon: MessageSquare, badge: 'Soon' },
    { id: 'automation', label: 'Automation', icon: Zap, badge: 'Soon' },
    { id: 'ai_assistant', label: 'AI Assistant', icon: Sparkles, badge: 'AI' },
  ];

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const initials = profile?.displayName
    ? profile.displayName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          id="sidebar-mobile-backdrop"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white text-gray-700 flex flex-col border-r border-gray-200 shadow-xl lg:shadow-none transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-xs">
              N
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-800">
              Nexa<span className="text-indigo-600">CRM</span>
            </span>
          </div>

          {/* Close button on mobile */}
          <button
            id="btn-close-sidebar-mobile"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Org Info */}
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-md bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Workspace</p>
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {organization?.name || 'Main Workspace'}
                </p>
              </div>
            </div>
            <div className="shrink-0" title="Multi-tenant Isolated">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center">
                  <Icon
                    className={`w-5 h-5 mr-3 transition-colors ${
                      isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge ? (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                      item.badge === 'AI'
                        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : (
                  isActive && <ChevronRight className="w-4 h-4 text-indigo-400" />
                )}
              </button>
            );
          })}

          <div className="pt-3 pb-1">
            <div className="border-t border-gray-100 my-2" />
            <button
              id="nav-item-settings"
              onClick={() => handleNav('settings')}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                currentTab === 'settings'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center">
                <Settings
                  className={`w-5 h-5 mr-3 ${
                    currentTab === 'settings' ? 'text-indigo-600' : 'text-gray-400'
                  }`}
                />
                <span>Settings</span>
              </div>
              {currentTab === 'settings' && <ChevronRight className="w-4 h-4 text-indigo-400" />}
            </button>
          </div>
        </nav>

        {/* User profile footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center shrink-0 shadow-2xs">
              {initials}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {profile?.displayName || 'Alexander Wright'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {organization?.name || 'Nexa Digital Agency'}
              </p>
            </div>
            <button
              id="btn-logout"
              onClick={() => logout()}
              title="Sign Out"
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
