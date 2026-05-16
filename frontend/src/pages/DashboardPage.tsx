import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { fetchStats, fetchLeads } from '../store/slices/leadsSlice';
import StatsCards from '../components/leads/StatsCards';
import Badge from '../components/ui/Badge';
import { STATUS_COLORS, SOURCE_COLORS, formatDate } from '../utils';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const { stats, leads, isLoading } = useAppSelector((s) => s.leads);

  useEffect(() => {
    dispatch(fetchStats());
    dispatch(fetchLeads({ sort: 'latest', page: 1, limit: 5 }));
  }, [dispatch]);

  const sourceData = ['Website', 'Instagram', 'Referral'].map((src) => ({
    source: src,
    count: stats?.sourceBreakdown.find((s) => s._id === src)?.count || 0,
  }));

  const maxSourceCount = Math.max(...sourceData.map((s) => s.count), 1);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Here's what's happening with your leads today.
          </p>
        </div>
        <button
          onClick={() => navigate('/leads')}
          className="btn-primary hidden sm:flex"
        >
          <Plus size={16} />
          Add Lead
        </button>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} isLoading={isLoading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-brand-600" />
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Recent Leads</h2>
            </div>
            <button
              onClick={() => navigate('/leads')}
              className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-6 py-4 animate-pulse">
                  <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-2.5 w-48 bg-slate-100 dark:bg-slate-800 rounded" />
                  </div>
                </div>
              ))
            ) : leads.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm text-slate-400">No leads yet. Start adding some!</p>
                <button onClick={() => navigate('/leads')} className="btn-primary mt-3 mx-auto">
                  <Plus size={14} /> Add Lead
                </button>
              </div>
            ) : (
              leads.map((lead) => (
                <div
                  key={lead._id}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => navigate('/leads')}
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                      {lead.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{lead.name}</p>
                    <p className="text-xs text-slate-400 truncate">{lead.email}</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                    <Badge label={lead.status} className={STATUS_COLORS[lead.status]} />
                    <span className="text-xs text-slate-400">{formatDate(lead.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Source Breakdown */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-5">Leads by Source</h2>
          <div className="space-y-4">
            {sourceData.map(({ source, count }) => (
              <div key={source}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Badge
                      label={source}
                      className={SOURCE_COLORS[source as keyof typeof SOURCE_COLORS]}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{count}</span>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 dark:bg-brand-400 rounded-full transition-all duration-700"
                    style={{ width: `${(count / maxSourceCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {stats && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Total Leads</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
