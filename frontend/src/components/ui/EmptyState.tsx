import React from 'react';
import { Users } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No leads found',
  description = 'Get started by creating your first lead.',
  action,
}) => (
  <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
    <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mb-4">
      <Users size={28} className="text-brand-500" />
    </div>
    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
    <p className="mt-1.5 text-sm text-slate-400 dark:text-slate-500 max-w-xs">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
