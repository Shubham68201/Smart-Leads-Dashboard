import React from 'react';
import { X, Mail, Tag, Globe, Calendar, FileText, User } from 'lucide-react';
import type { Lead } from '../../types';
import Badge from '../ui/Badge';
import { STATUS_COLORS, SOURCE_COLORS, formatDate } from '../../utils';

interface LeadDetailDrawerProps {
  lead: Lead | null;
  onClose: () => void;
  onEdit: () => void;
}

const LeadDetailDrawer: React.FC<LeadDetailDrawerProps> = ({ lead, onClose, onEdit }) => {
  if (!lead) return null;

  const createdByName =
    typeof lead.createdBy === 'string'
      ? lead.createdBy
      : lead.createdBy?.name || 'Unknown';

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl overflow-y-auto animate-slide-down">
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Lead Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-brand-600 dark:text-brand-400">
                {lead.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{lead.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                <Mail size={13} />
                {lead.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge label={lead.status} className={STATUS_COLORS[lead.status]} />
            <Badge label={lead.source} className={SOURCE_COLORS[lead.source]} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Tag size={12} />
                <span>Status</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{lead.status}</p>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Globe size={12} />
                <span>Source</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{lead.source}</p>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Calendar size={12} />
                <span>Created</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{formatDate(lead.createdAt)}</p>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <User size={12} />
                <span>Created By</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{createdByName}</p>
            </div>
          </div>

          {lead.notes && (
            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <FileText size={12} />
                <span>Notes</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{lead.notes}</p>
            </div>
          )}

          <button onClick={onEdit} className="btn-primary w-full justify-center">
            Edit Lead
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailDrawer;
