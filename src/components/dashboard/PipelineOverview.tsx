import React, { useState } from 'react';
import { Kanban, ArrowRight } from 'lucide-react';
import { Opportunity } from '../../types';
import { EmptyState } from '../ui/EmptyState';

interface PipelineOverviewProps {
  opportunities: Opportunity[];
  onOpenAddOpportunity?: () => void;
  onViewPipeline?: () => void;
}

export const PipelineOverview: React.FC<PipelineOverviewProps> = ({
  opportunities,
  onOpenAddOpportunity,
  onViewPipeline,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d'>('30d');

  const stages: { id: Opportunity['stage']; label: string; color: string; barColor: string }[] = [
    { id: 'discovery', label: 'Discovery', color: 'bg-indigo-200', barColor: 'bg-indigo-200' },
    { id: 'proposal', label: 'Proposal Sent', color: 'bg-indigo-300', barColor: 'bg-indigo-300' },
    { id: 'negotiation', label: 'In Negotiation', color: 'bg-indigo-400', barColor: 'bg-indigo-400' },
    { id: 'won', label: 'Closed Won', color: 'bg-indigo-600', barColor: 'bg-indigo-600' },
    { id: 'lost', label: 'Closed Lost', color: 'bg-gray-300', barColor: 'bg-gray-300' },
  ];

  const totalValue = opportunities
    .filter((o) => o.stage !== 'lost')
    .reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

  const stageData = stages.map((st) => {
    const oppsInStage = opportunities.filter((o) => o.stage === st.id);
    const value = oppsInStage.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
    const percent = totalValue > 0 ? Math.round((value / totalValue) * 100) : 0;
    return {
      ...st,
      count: oppsInStage.length,
      value,
      percent,
    };
  });

  return (
    <div id="dashboard-pipeline-overview" className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Sleek Header */}
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-800 text-base">Pipeline Overview</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Active: <span className="font-semibold text-gray-900">${totalValue.toLocaleString()}</span> across {opportunities.filter((o) => o.stage !== 'lost').length} deals
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSelectedPeriod('7d')}
            className={`text-xs font-medium px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              selectedPeriod === '7d'
                ? 'bg-indigo-50 text-indigo-600 font-semibold'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setSelectedPeriod('30d')}
            className={`text-xs font-medium px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              selectedPeriod === '30d'
                ? 'bg-indigo-50 text-indigo-600 font-semibold'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            30 Days
          </button>
          {onViewPipeline && (
            <button
              onClick={onViewPipeline}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 ml-2 flex items-center gap-0.5 hover:underline cursor-pointer"
            >
              <span>Kanban</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="p-5">
        {opportunities.length === 0 ? (
          <EmptyState
            icon={Kanban}
            title="No pipeline data yet"
            description="Track deal milestones, value projections, and win rates by recording sales opportunities."
            actionLabel="+ Add Opportunity"
            onAction={onOpenAddOpportunity}
          />
        ) : (
          <div className="space-y-5">
            {/* Visual stage pipeline bar */}
            <div>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium mb-1.5">
                <span>Stage Distribution</span>
                <span>${totalValue.toLocaleString()} Active Value</span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full flex overflow-hidden p-0.5 gap-0.5">
                {stageData.map((st) => {
                  if (st.percent === 0 && st.count === 0) return null;
                  const displayWidth = st.percent > 0 ? st.percent : (st.count > 0 ? 5 : 0);
                  return (
                    <div
                      key={st.id}
                      className={`${st.barColor} rounded-full transition-all duration-300`}
                      style={{ width: `${displayWidth}%` }}
                      title={`${st.label}: $${st.value.toLocaleString()} (${st.count} deals)`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Stage Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
              {stageData.map((st) => (
                <div
                  key={st.id}
                  className="p-3 rounded-lg border border-gray-100 bg-gray-50/50 flex flex-col justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${st.color} shrink-0`} />
                      <span className="text-xs font-semibold text-gray-700 truncate">{st.label}</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-500 px-1.5 py-0.5 rounded bg-white border border-gray-200 shrink-0">
                      {st.count}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    ${st.value.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
