import { create } from 'zustand';
import { StatsOverview, CategoryStats } from '../types';
import { statsApi } from '../services/api';

interface StatsState {
  overview: StatsOverview | null;
  categoryStats: CategoryStats[];
  trendData: any[];
  loading: boolean;

  fetchOverview: (params?: { startDate?: string; endDate?: string }) => Promise<void>;
  fetchCategoryStats: (params?: { startDate?: string; endDate?: string; type?: number }) => Promise<void>;
  fetchTrend: (params?: { startDate?: string; endDate?: string; type?: number }) => Promise<void>;
}

export const useStatsStore = create<StatsState>((set) => ({
  overview: null,
  categoryStats: [],
  trendData: [],
  loading: false,

  fetchOverview: async (params) => {
    set({ loading: true });
    try {
      const res = await statsApi.getOverview(params);
      set({ overview: res.data.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchCategoryStats: async (params) => {
    set({ loading: true });
    try {
      const res = await statsApi.getCategoryStats(params);
      set({ categoryStats: res.data.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchTrend: async (params) => {
    set({ loading: true });
    try {
      const res = await statsApi.getTrend(params);
      set({ trendData: res.data.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },
}));