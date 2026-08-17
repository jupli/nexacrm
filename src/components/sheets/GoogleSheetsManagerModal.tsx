import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Plus,
  Unlink,
  Layers,
  Database,
  ArrowDownToLine,
  ArrowUpFromLine,
  X,
  Sparkles,
} from 'lucide-react';
import {
  getSheetsConfig,
  saveSheetsConfig,
  requestGoogleAccessToken,
  disconnectGoogleSheets,
  createCRMSpreadsheet,
  GoogleSheetsConfig,
} from '../../services/sheets/googleSheetsService';
import { apiRequest } from '../../services/sheets/sheetsClient';
import { Button } from '../ui/Button';

interface GoogleSheetsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged?: () => void;
}

export const GoogleSheetsManagerModal: React.FC<GoogleSheetsManagerModalProps> = ({
  isOpen,
  onClose,
  onDataChanged,
}) => {
  const [config, setConfig] = useState<GoogleSheetsConfig>(getSheetsConfig());
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [customSheetInput, setCustomSheetInput] = useState('');
  const [serverStatus, setServerStatus] = useState<any>(null);

  const fetchServerConfig = async () => {
    try {
      const info = await apiRequest('/api/config/sheets');
      setServerStatus(info);
      if (info.configured && info.sheetId && !config.spreadsheetId) {
        saveSheetsConfig({
          spreadsheetId: info.sheetId,
          spreadsheetName: info.spreadsheetName || 'NexaCRM Database',
          spreadsheetUrl: info.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${info.sheetId}/edit`,
        });
      }
    } catch {
      // ignore
    }
  };

  const refreshState = () => {
    const cfg = getSheetsConfig();
    setConfig(cfg);
    fetchServerConfig();
  };

  useEffect(() => {
    if (isOpen) {
      refreshState();
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isConnected = Boolean(config.accessToken && (!config.tokenExpiresAt || config.tokenExpiresAt > Date.now()));

  const handleConnectGoogle = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await requestGoogleAccessToken();
      refreshState();
      setSuccessMsg('Google Account connected successfully!');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to authenticate with Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    disconnectGoogleSheets();
    refreshState();
    setSuccessMsg('Google Account disconnected.');
  };

  const handleCreateSheet = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await createCRMSpreadsheet('NexaCRM Database');
      // Notify server of new sheet
      await apiRequest('/api/config/set-sheet-id', {
        method: 'POST',
        body: JSON.stringify({ sheetId: result.spreadsheetId, accessToken: config.accessToken }),
      });
      refreshState();
      setSuccessMsg(`Google Sheet database initialized: "${result.title}"!`);
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create Google Sheet.');
    } finally {
      setLoading(false);
    }
  };

  const handleLinkCustomSheet = async () => {
    const val = customSheetInput.trim();
    if (!val) return;

    let extractedId = val;
    const match = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1]) {
      extractedId = match[1];
    }

    setLoading(true);
    try {
      saveSheetsConfig({
        spreadsheetId: extractedId,
        spreadsheetName: 'NexaCRM Database',
        spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${extractedId}/edit`,
        lastSyncedAt: new Date().toISOString(),
      });

      await apiRequest('/api/config/set-sheet-id', {
        method: 'POST',
        body: JSON.stringify({ sheetId: extractedId, accessToken: config.accessToken }),
      });

      setCustomSheetInput('');
      refreshState();
      setSuccessMsg(`Connected Google Sheet ID: ${extractedId}`);
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to link Google Sheet.');
    } finally {
      setLoading(false);
    }
  };

  const handleInitStructure = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await apiRequest('/api/sheets/init', { method: 'POST' });
      setSuccessMsg('Successfully initialized all 13 CRM sheets and headers in your Google Spreadsheet!');
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to initialize sheets structure.');
    } finally {
      setLoading(false);
    }
  };

  const activeSheetId = config.spreadsheetId || serverStatus?.sheetId;
  const activeSheetUrl = config.spreadsheetUrl || serverStatus?.spreadsheetUrl;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-indigo-900 to-indigo-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Google Sheets CRM Database</h2>
              <p className="text-xs text-indigo-200">
                Live spreadsheet storage for contacts, leads, deals, tasks, and activities
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-indigo-200 hover:text-white hover:bg-indigo-700/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-sm text-gray-700">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2.5 text-rose-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="flex-1">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2.5 text-emerald-800 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <div className="flex-1">{successMsg}</div>
            </div>
          )}

          {/* Section 1: Google Account Connection */}
          <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-gray-900">1. Google Account Authorization</span>
                {isConnected ? (
                  <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Connected</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                    Client Auth Optional
                  </span>
                )}
              </div>

              {isConnected ? (
                <button
                  onClick={handleDisconnect}
                  className="text-xs text-rose-600 hover:text-rose-700 flex items-center space-x-1 font-medium hover:underline cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  <span>Disconnect</span>
                </button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={handleConnectGoogle}
                  isLoading={loading}
                  leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  Connect Google Account
                </Button>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Allows the CRM to create and modify spreadsheets under your Google account.
            </p>
          </div>

          {/* Section 2: Active Google Spreadsheet */}
          <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-900">2. Google Spreadsheet CRM Database</span>
              {activeSheetUrl && (
                <a
                  href={activeSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center space-x-1 hover:underline"
                >
                  <span>Open in Google Sheets</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {activeSheetId ? (
              <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-800">{serverStatus?.spreadsheetName || config.spreadsheetName || 'NexaCRM Database'}</span>
                  <span className="text-gray-400 font-mono text-[10px]">ID: {activeSheetId.substring(0, 16)}...</span>
                </div>
                <div className="text-[11px] text-gray-500 flex items-center justify-between">
                  <span>Status: <strong className="text-emerald-600">Active Database Target</strong></span>
                  <button
                    onClick={handleInitStructure}
                    className="text-indigo-600 hover:underline font-semibold cursor-pointer"
                  >
                    Re-verify 13 Sheets Structure
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-gray-500">
                  Provide your Google Spreadsheet ID or create a new "NexaCRM Database" spreadsheet:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Paste Google Sheet URL or ID..."
                    value={customSheetInput}
                    onChange={(e) => setCustomSheetInput(e.target.value)}
                    className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handleLinkCustomSheet}
                    disabled={!customSheetInput.trim()}
                    isLoading={loading}
                    className="text-xs whitespace-nowrap"
                  >
                    Connect Sheet
                  </Button>
                </div>

                {isConnected && (
                  <div className="pt-2 border-t border-gray-200/80">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCreateSheet}
                      isLoading={loading}
                      leftIcon={<Plus className="w-3.5 h-3.5 text-indigo-600" />}
                      className="w-full justify-center bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold"
                    >
                      + Create New "NexaCRM Database" Spreadsheet
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 3: Sheets Schema Info */}
          <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
            <span className="font-bold text-gray-900">3. Structured CRM Tables</span>
            <p className="text-xs text-gray-500">
              The CRM reads and writes across 13 dedicated sheets:
            </p>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                'Users',
                'Organizations',
                'Contacts',
                'Leads',
                'Companies',
                'Opportunities',
                'Pipelines',
                'PipelineStages',
                'Tasks',
                'Activities',
                'Notes',
                'Tags',
                'Settings',
              ].map((sheet) => (
                <span
                  key={sheet}
                  className="px-2 py-1 bg-white border border-gray-200 rounded-md font-mono text-gray-700 font-semibold shadow-2xs"
                >
                  {sheet}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end text-xs">
          <Button size="sm" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
