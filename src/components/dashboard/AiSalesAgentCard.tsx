import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { NavTab } from '../../types';

interface AiSalesAgentCardProps {
  onNavigateTab?: (tab: NavTab) => void;
}

export const AiSalesAgentCard: React.FC<AiSalesAgentCardProps> = ({ onNavigateTab }) => {
  return (
    <div
      id="dashboard-ai-sales-agent-card"
      className="bg-indigo-900 rounded-xl p-6 text-white shadow-sm relative overflow-hidden"
    >
      {/* Background glow decoration */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center space-x-2 text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-2">
        <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
        <span>AI Assistant</span>
      </div>

      <h3 className="font-bold text-base mb-2 tracking-tight text-white">AI Sales Agent</h3>
      <p className="text-xs text-indigo-200 mb-4 leading-relaxed">
        I've analyzed your pipeline activities and identified opportunities requiring follow-up. Would you like automated outreach suggestions?
      </p>

      <button
        id="btn-ai-view-suggestions"
        onClick={() => onNavigateTab && onNavigateTab('ai_assistant')}
        className="w-full py-2 px-4 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
      >
        <span>View AI Insights</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
