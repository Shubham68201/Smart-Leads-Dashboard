import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Download } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import {
  fetchLeads,
  createLead,
  updateLead,
  deleteLead,
  setFilters,
  setSelectedLead,
  resetFilters,
} from '../store/slices/leadsSlice';
import { useDebounce } from '../hooks/useDebounce';
import { leadService } from '../services/leadService';
import type { Lead, LeadFormData, LeadFilters } from '../types';
import LeadFormModal from '../components/leads/LeadFormModal';
import LeadDetailDrawer from '../components/leads/LeadDetailDrawer';
import LeadsFilterBar from '../components/leads/LeadsFilterBar';
import LeadRow from '../components/leads/LeadRow';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import Spinner from '../components/ui/Spinner';
import { downloadCSV } from '../utils';
import toast from 'react-hot-toast';

const LeadsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { leads, isLoading, meta, filters } = useAppSelector((s) => s.leads);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [viewLead, setViewLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 400);

  // Fetch leads whenever filters change
  useEffect(() => {
    dispatch(fetchLeads(filters));
  }, [dispatch, filters]);

  // Update search filter when debounced value changes
  useEffect(() => {
    dispatch(setFilters({ search: debouncedSearch || undefined, page: 1 }));
  }, [debouncedSearch, dispatch]);

  const handleFilterChange = useCallback(
    (newFilters: Partial<LeadFilters>) => {
      dispatch(setFilters(newFilters));
    },
    [dispatch]
  );

  const handleReset = () => {
    setSearchInput('');
    dispatch(resetFilters());
  };

  const handleCreate = async (data: LeadFormData) => {
    setIsSubmitting(true);
    const result = await dispatch(createLead(data));
    setIsSubmitting(false);
    if (createLead.fulfilled.match(result)) {
      toast.success('Lead created successfully');
      setIsFormOpen(false);
      dispatch(fetchLeads(filters));
    } else {
      toast.error('Failed to create lead');
    }
  };

  const handleUpdate = async (data: LeadFormData) => {
    if (!editLead) return;
    setIsSubmitting(true);
    const result = await dispatch(updateLead({ id: editLead._id, data }));
    setIsSubmitting(false);
    if (updateLead.fulfilled.match(result)) {
      toast.success('Lead updated');
      setEditLead(null);
      setIsFormOpen(false);
      if (viewLead?._id === editLead._id) setViewLead(result.payload as Lead);
    } else {
      toast.error('Failed to update lead');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const result = await dispatch(deleteLead(deleteTarget._id));
    setIsDeleting(false);
    if (deleteLead.fulfilled.match(result)) {
      toast.success('Lead deleted');
      setDeleteTarget(null);
      if (viewLead?._id === deleteTarget._id) setViewLead(null);
    } else {
      toast.error('Failed to delete lead');
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const blob = await leadService.exportCSV(filters);
      downloadCSV(blob, `leads-${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('CSV exported');
    } catch {
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const openEdit = (lead: Lead) => {
    setEditLead(lead);
    setIsFormOpen(true);
  };

  const openCreate = () => {
    setEditLead(null);
    setIsFormOpen(true);
  };

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Leads</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {meta ? `${meta.total} lead${meta.total !== 1 ? 's' : ''} total` : 'Manage your leads'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={isExporting || leads.length === 0}
            className="btn-secondary"
          >
            {isExporting ? <Spinner size="sm" /> : <Download size={15} />}
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} />
            <span className="hidden sm:inline">Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <LeadsFilterBar
        filters={filters}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <Spinner size="lg" className="text-brand-500" />
              <p className="text-sm text-slate-400">Loading leads...</p>
            </div>
          </div>
        ) : leads.length === 0 ? (
          <EmptyState
            title={filters.search || filters.status || filters.source ? 'No leads match your filters' : 'No leads yet'}
            description={
              filters.search || filters.status || filters.source
                ? 'Try adjusting or clearing your filters.'
                : 'Get started by creating your first lead.'
            }
            action={
              filters.search || filters.status || filters.source ? (
                <button onClick={handleReset} className="btn-secondary">
                  Clear Filters
                </button>
              ) : (
                <button onClick={openCreate} className="btn-primary">
                  <Plus size={14} /> Add Lead
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Lead
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Source
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">
                    Created
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <LeadRow
                    key={lead._id}
                    lead={lead}
                    onView={(l) => setViewLead(l)}
                    onEdit={openEdit}
                    onDelete={(l) => setDeleteTarget(l)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="px-4 py-4">
            <Pagination
              meta={meta}
              onPageChange={(page) => handleFilterChange({ page })}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <LeadFormModal
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditLead(null); }}
        onSubmit={editLead ? handleUpdate : handleCreate}
        editLead={editLead}
        isLoading={isSubmitting}
      />

      <LeadDetailDrawer
        lead={viewLead}
        onClose={() => setViewLead(null)}
        onEdit={() => {
          if (viewLead) {
            openEdit(viewLead);
            dispatch(setSelectedLead(viewLead));
          }
        }}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Lead"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default LeadsPage;
