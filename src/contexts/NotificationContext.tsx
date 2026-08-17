import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  title?: string;
}

interface NotificationContextType {
  showNotification: (type: NotificationType, message: string, title?: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const showNotification = (type: NotificationType, message: string, title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    const item: Notification = { id, type, message, title };
    setNotifications((prev) => [...prev, item]);

    setTimeout(() => {
      removeNotification(id);
    }, 4500);
  };

  const success = (message: string, title?: string) => showNotification('success', message, title);
  const error = (message: string, title?: string) => showNotification('error', message, title);
  const info = (message: string, title?: string) => showNotification('info', message, title);

  return (
    <NotificationContext.Provider value={{ showNotification, success, error, info }}>
      {children}
      {/* Fixed Toast Container */}
      <div id="toast-container" className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none">
        {notifications.map((n) => (
          <div
            key={n.id}
            id={`toast-${n.id}`}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-3 ${
              n.type === 'success'
                ? 'bg-emerald-50/95 border-emerald-200 text-emerald-900'
                : n.type === 'error'
                ? 'bg-rose-50/95 border-rose-200 text-rose-900'
                : 'bg-indigo-50/95 border-indigo-200 text-indigo-900'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {n.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
              {n.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-600" />}
              {n.type === 'info' && <Info className="w-5 h-5 text-indigo-600" />}
            </div>
            <div className="flex-1 min-w-0">
              {n.title && <p className="text-sm font-semibold mb-0.5">{n.title}</p>}
              <p className="text-sm leading-relaxed">{n.message}</p>
            </div>
            <button
              id={`toast-close-${n.id}`}
              onClick={() => removeNotification(n.id)}
              className="shrink-0 text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export function useNotification(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
