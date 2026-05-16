import api from './api';
import type { Lead, LeadFormData, LeadFilters, ApiResponse, LeadStats } from '../types';

export const leadService = {
  async getLeads(filters: LeadFilters): Promise<ApiResponse<Lead[]>> {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', filters.page.toString());
    if (filters.limit) params.set('limit', filters.limit.toString());

    const response = await api.get<ApiResponse<Lead[]>>(`/leads?${params.toString()}`);
    return response.data;
  },

  async getLeadById(id: string): Promise<Lead> {
    const response = await api.get<ApiResponse<Lead>>(`/leads/${id}`);
    return response.data.data!;
  },

  async createLead(data: LeadFormData): Promise<Lead> {
    const response = await api.post<ApiResponse<Lead>>('/leads', data);
    return response.data.data!;
  },

  async updateLead(id: string, data: Partial<LeadFormData>): Promise<Lead> {
    const response = await api.put<ApiResponse<Lead>>(`/leads/${id}`, data);
    return response.data.data!;
  },

  async deleteLead(id: string): Promise<void> {
    await api.delete(`/leads/${id}`);
  },

  async exportCSV(filters: LeadFilters): Promise<Blob> {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);

    const response = await api.get(`/leads/export/csv?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data as Blob;
  },

  async getStats(): Promise<LeadStats> {
    const response = await api.get<ApiResponse<LeadStats>>('/leads/stats');
    return response.data.data!;
  },
};
