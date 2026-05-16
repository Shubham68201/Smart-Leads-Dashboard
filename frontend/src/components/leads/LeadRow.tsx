import React from 'react';
import { Pencil, Trash2, Eye } from 'lucide-react';
import type { Lead } from '../../types';
import Badge from '../ui/Badge';
import { STATUS_COLORS, SOURCE_COLORS, formatDate } from '../../utils';

interface LeadRowProps {
  lead: Lead;
  onView: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

const LeadRow: React.FC<LeadRowProps> = ({ lead, onView, onEdit, onDelete }) => {
  const initials = lead.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <tr className="group border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-brand-600 dark:text-brand-400">{initials}</span>
          </div>
          <div>
            <button
              onClick={() => onView(lead)}
              className="text-sm font-semibold text-slate-800 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors text-left"
            >
              {lead.name}
            </button>
            <p className="text-xs text-slate-400 dark:text-slate-500">{lead.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5">
        <Badge label={lead.status} className={STATUS_COLORS[lead.status]} />
      </td>
      <td className="px-4 py-3.5">
        <Badge label={lead.source} className={SOURCE_COLORS[lead.source]} />
      </td>
      <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400 hidden md:table-cell">
        {formatDate(lead.createdAt)}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onView(lead)}
            className="p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg transition-all"
            title="View"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={() => onEdit(lead)}
            className="p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-all"
            title="Edit"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(lead)}
            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default LeadRow;
