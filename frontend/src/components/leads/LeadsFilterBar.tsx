import React from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import type { LeadFilters, LeadStatus, LeadSource } from '../../types';
import { STATUS_OPTIONS, SOURCE_OPTIONS } from '../../utils';

interface LeadsFilterBarProps {
  filters: LeadFilters;
  searchInput: string;
  onSearchChange: (val: string) => void;
  onFilterChange: (filters: Partial<LeadFilters>) => void;
  onReset: () => void;
}

const LeadsFilterBar: React.FC<LeadsFilterBarProps> = ({
  filters,
  searchInput,
  onSearchChange,
  onFilterChange,
  onReset,
}) => {
  const hasActiveFilters = filters.status || filters.source || searchInput || filters.sort !== 'latest';

  return (
    <div className="card p-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={14} className="text-slate-400 flex-shrink-0" />
            <select
              value={filters.status || ''}
              onChange={(e) => onFilterChange({ status: (e.target.value as LeadStatus) || undefined, page: 1 })}
              className="select-field !w-auto"
            >
              <option value="">All Status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <select
            value={filters.source || ''}
            onChange={(e) => onFilterChange({ source: (e.target.value as LeadSource) || undefined, page: 1 })}
            className="select-field !w-auto"
          >
            <option value="">All Sources</option>
            {SOURCE_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={filters.sort || 'latest'}
            onChange={(e) => onFilterChange({ sort: e.target.value as 'latest' | 'oldest', page: 1 })}
            className="select-field !w-auto"
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="btn-secondary !px-3 !py-2 text-slate-500"
              title="Reset filters"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeadsFilterBar;
