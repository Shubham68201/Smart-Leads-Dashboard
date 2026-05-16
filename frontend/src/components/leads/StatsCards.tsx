import React from 'react';
import { Users, TrendingUp, Target, XCircle } from 'lucide-react';
import type { LeadStats } from '../../types';
import Spinner from '../ui/Spinner';

interface StatsCardsProps {
  stats: LeadStats | null;
  isLoading?: boolean;
}

const STATUS_ICONS = {
  New: <Users size={20} />,
  Contacted: <TrendingUp size={20} />,
  Qualified: <Target size={20} />,
  Lost: <XCircle size={20} />,
};

const STATUS_CARD_STYLES: Record<string, string> = {
  New: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
  Contacted: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
  Qualified: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
  Lost: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
};

const StatsCards: React.FC<StatsCardsProps> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card p-5 flex items-center justify-center h-24 animate-pulse">
            <div className="w-16 h-4 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const statusData = ['New', 'Contacted', 'Qualified', 'Lost'].map((status) => ({
    status,
    count: stats?.statusBreakdown.find((s) => s._id === status)?.count || 0,
  }));

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statusData.map(({ status, count }) => (
        <div key={status} className="card p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {status}
            </span>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${STATUS_CARD_STYLES[status]}`}>
              {STATUS_ICONS[status as keyof typeof STATUS_ICONS]}
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{count}</p>
          {stats && (
            <p className="mt-1 text-xs text-slate-400">
              {stats.total > 0 ? Math.round((count / stats.total) * 100) : 0}% of total
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
