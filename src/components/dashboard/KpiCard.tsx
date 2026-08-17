import React from 'react';
import { LucideIcon, TrendingUp } from 'lucide-react';

interface KpiCardProps {
  id?: string;
  title: string;
  value: string | number;
  icon: LucideIcon;
  colorScheme?: 'indigo' | 'emerald' | 'amber' | 'sky';
  subtitle?: string;
  change?: string;
  changePositive?: boolean;
  onClick?: () => void;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  id,
  title,
  value,
  icon: Icon,
  subtitle,
  change,
  changePositive = true,
  onClick,
}) => {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between transition-all ${
        onClick ? 'cursor-pointer hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5' : 'hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500 font-medium">{title}</span>
        <span className="p-2 rounded-lg bg-gray-50 border border-gray-100 text-gray-400">
          <Icon className="w-4 h-4" />
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-bold text-gray-900 tracking-tight">{value}</span>
        {change ? (
          <span
            className={`text-xs font-semibold flex items-center gap-0.5 ${
              changePositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            {change}
          </span>
        ) : subtitle ? (
          <span className="text-xs font-medium text-gray-400">{subtitle}</span>
        ) : null}
      </div>
    </div>
  );
};
