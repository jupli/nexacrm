import React, { useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Users,
  Database,
  Key,
  Layers,
  Sparkles,
  Zap,
  MessageSquare,
  Lock,
  FileSpreadsheet,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Settings,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { getSheetsConfig } from '../../services/sheets/googleSheetsService';
import { GoogleSheetsManagerModal } from '../sheets/GoogleSheetsManagerModal';

export const SettingsView: React.FC = () => {
  const { profile, organization } = useAuth();
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const sheetsConfig = getSheetsConfig();

  const isSheetsConnected = Boolean(
    sheetsConfig.accessToken && (!sheetsConfig.tokenExpiresAt || sheetsConfig.tokenExpiresAt > Date.now())
  );

  const preparedModules = [
    { name: 'WhatsApp & SMS Hub', icon: MessageSquare, desc: 'Two-way synchronized messaging & automated SMS broadcasts' },
    { name: 'Email Sequence Automation', icon: Zap, desc: 'Drip campaign builder with condition triggers' },
    { name: 'AI Sales Assistant (Gemini)', icon: Sparkles, desc: 'Auto lead scoring, smart replies, and conversation summaries' },
    { name: 'Multi-Tenant Agency & Billing', icon: Layers, desc: 'Stripe SaaS subscriptions, sub-accounts, and white-label domains' },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Active Database Configuration: Google Sheets Testing Engine */}
      <Card
        title="Active CRM Database Engine"
        subtitle="Current active database layer for testing and CRM data storage"
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 gap-3">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-bold text-emerald-950">Google Sheets Testing Database</h3>
                  <Badge variant={isSheetsConnected ? 'green' : 'blue'}>
                    {isSheetsConnected ? 'Google Sheets Live' : 'Local Testing Mode'}
                  </Badge>
                </div>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  {isSheetsConnected && sheetsConfig.spreadsheetId
                    ? `Synchronized with spreadsheet "${sheetsConfig.spreadsheetName || 'NexaCRM Testing Database'}". All contacts, leads, deals, and tasks are mirrored in Google Sheets.`
                    : 'Testing database is active with zero-latency local caching. Connect your Google account to automatically sync tables to Google Sheets.'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              {sheetsConfig.spreadsheetUrl && (
                <a
                  href={sheetsConfig.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 bg-white text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold hover:bg-emerald-100/50 flex items-center space-x-1.5 transition-colors"
                >
                  <span>Open Sheet</span>
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                </a>
              )}
              <Button
                size="sm"
                variant="primary"
                onClick={() => setIsSheetsModalOpen(true)}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
              >
                Configure Sync
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
              <p className="text-xs font-bold text-slate-800">Database Engine</p>
              <p className="text-xs text-emerald-700 font-semibold mt-1">Google Sheets REST API v4</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Contacts, Leads, Deals, Tasks, Activities</p>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
              <p className="text-xs font-bold text-slate-800">Authentication Protocol</p>
              <p className="text-xs text-indigo-700 font-semibold mt-1">Google Identity Services (GIS)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">OAuth 2.0 Spreadsheets & Drive scopes</p>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
              <p className="text-xs font-bold text-slate-800">Caching & Performance</p>
              <p className="text-xs text-slate-700 font-semibold mt-1">Local Real-time Cache</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Sub-millisecond UI state updates</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Organization Info */}
      <Card
        title="Organization & Workspace"
        subtitle="Multi-tenant tenant identification and scoping configuration"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Organization Name</span>
            <p className="text-base font-bold text-slate-900 mt-1">{organization?.name || 'Workspace'}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Organization ID (Tenant Scope)</span>
            <p className="text-xs font-mono text-slate-800 mt-1.5 break-all">{organization?.id || 'org_id'}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Tenant Owner</span>
            <p className="text-sm font-semibold text-slate-800 mt-1">{profile?.displayName} ({profile?.email})</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Subscription Tier</span>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="purple">Starter Pro (Active)</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Future Roadmap / Extension Modules */}
      <Card
        title="Prepared Modular Extensions"
        subtitle="Architecture is ready for future CRM enhancements"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {preparedModules.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.name} className="p-3 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{m.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Google Sheets Modal */}
      <GoogleSheetsManagerModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
      />
    </div>
  );
};
