import React from 'react';
import { LucideIcon, Sparkles, Zap, MessageSquare, Calendar } from 'lucide-react';
import { NavTab } from '../../types';
import { Button } from '../ui/Button';

interface ModulePlaceholderViewProps {
  tab: NavTab;
  onNavigateToDashboard: () => void;
}

export const ModulePlaceholderView: React.FC<ModulePlaceholderViewProps> = ({
  tab,
  onNavigateToDashboard,
}) => {
  const meta: Record<string, { icon: LucideIcon; title: string; desc: string; features: string[] }> = {
    calendar: {
      icon: Calendar,
      title: 'Sales Calendar & Meeting Scheduler',
      desc: 'Connect Google Calendar or Outlook to sync client calls, demo appointments, and team tasks directly with CRM contacts.',
      features: ['Two-way calendar sync', 'Automated booking links', 'Meeting notes linked to contacts'],
    },
    conversations: {
      icon: MessageSquare,
      title: 'Unified Communication Inbox',
      desc: 'Centralized messaging interface supporting two-way WhatsApp Business, SMS, and Email conversations linked to client timelines.',
      features: ['WhatsApp Business API integration', 'Twilio SMS automation', 'Team shared inbox with assignment'],
    },
    automation: {
      icon: Zap,
      title: 'Visual Workflow Automation Builder',
      desc: 'Create drag-and-drop triggers, conditions, and actions when new contacts register, deals change stage, or form submissions occur.',
      features: ['Trigger on new lead / stage change', 'Automated email sequences', 'Webhook triggers & Zapier support'],
    },
    ai_assistant: {
      icon: Sparkles,
      title: 'AI Sales Assistant & Intelligence',
      desc: 'Powered by Gemini AI to automatically score leads, draft personalized follow-ups, summarize meetings, and suggest next best actions.',
      features: ['Automated lead scoring & intent detection', 'One-click email & message generation', 'Deal health risk analysis'],
    },
  };

  const current = meta[tab] || {
    icon: Sparkles,
    title: 'Module Architecture Prepared',
    desc: 'This module is registered in the database architecture and ready for implementation.',
    features: ['Modular code structure', 'Multi-tenant database schema prepared'],
  };

  const Icon = current.icon;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8 max-w-3xl shadow-2xs">
      <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900 tracking-tight">{current.title}</h2>
      <p className="text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">{current.desc}</p>

      <div className="mt-6 pt-6 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Architecture Foundation Ready
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {current.features.map((feat) => (
            <div key={feat} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700">
              ✓ {feat}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <Button onClick={onNavigateToDashboard} variant="primary">
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};
