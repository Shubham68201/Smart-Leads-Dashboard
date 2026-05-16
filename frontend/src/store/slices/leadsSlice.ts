import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { leadService } from '../../services/leadService';
import type { LeadsState, Lead, LeadFormData, LeadFilters } from '../../types';

const initialState: LeadsState = {
  leads: [],
  selectedLead: null,
  isLoading: false,
  error: null,
  meta: null,
  filters: { sort: 'latest', page: 1, limit: 10 },
  stats: null,
};

export const fetchLeads = createAsyncThunk(
  'leads/fetchLeads',
  async (filters: LeadFilters, { rejectWithValue }) => {
    try {
      return await leadService.getLeads(filters);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch leads');
    }
  }
);

export const fetchLeadById = createAsyncThunk(
  'leads/fetchLeadById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await leadService.getLeadById(id);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch lead');
    }
  }
);

export const createLead = createAsyncThunk(
  'leads/createLead',
  async (data: LeadFormData, { rejectWithValue }) => {
    try {
      return await leadService.createLead(data);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to create lead');
    }
  }
);

export const updateLead = createAsyncThunk(
  'leads/updateLead',
  async ({ id, data }: { id: string; data: Partial<LeadFormData> }, { rejectWithValue }) => {
    try {
      return await leadService.updateLead(id, data);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to update lead');
    }
  }
);

export const deleteLead = createAsyncThunk(
  'leads/deleteLead',
  async (id: string, { rejectWithValue }) => {
    try {
      await leadService.deleteLead(id);
      return id;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to delete lead');
    }
  }
);

export const fetchStats = createAsyncThunk('leads/fetchStats', async (_, { rejectWithValue }) => {
  try {
    return await leadService.getStats();
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } };
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch stats');
  }
});

const leadsSlice = createSlice({
  name: 'leads',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<LeadFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSelectedLead: (state, action: PayloadAction<Lead | null>) => {
      state.selectedLead = action.payload;
    },
    clearError: (state) => { state.error = null; },
    resetFilters: (state) => {
      state.filters = { sort: 'latest', page: 1, limit: 10 };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeads.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leads = action.payload.data || [];
        state.meta = action.payload.meta || null;
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchLeadById.fulfilled, (state, action) => {
        state.selectedLead = action.payload;
      })
      .addCase(createLead.fulfilled, (state, action) => {
        state.leads.unshift(action.payload);
        if (state.meta) state.meta.total += 1;
      })
      .addCase(updateLead.fulfilled, (state, action) => {
        const idx = state.leads.findIndex((l) => l._id === action.payload._id);
        if (idx !== -1) state.leads[idx] = action.payload;
        if (state.selectedLead?._id === action.payload._id) {
          state.selectedLead = action.payload;
        }
      })
      .addCase(deleteLead.fulfilled, (state, action) => {
        state.leads = state.leads.filter((l) => l._id !== action.payload);
        if (state.meta) state.meta.total -= 1;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  },
});

export const { setFilters, setSelectedLead, clearError, resetFilters } = leadsSlice.actions;
export default leadsSlice.reducer;
