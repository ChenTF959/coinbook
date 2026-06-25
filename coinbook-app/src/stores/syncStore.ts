import { create } from 'zustand';
import { SyncTask, SyncSetting, ClassifyRule, Bill } from '../types';
import { syncApi } from '../services/api';

interface SyncState {
  syncTasks: SyncTask[];
  currentTask: SyncTask | null;
  syncSettings: SyncSetting | null;
  classifyRules: ClassifyRule[];
  syncedBills: Bill[];
  loading: boolean;

  executeSync: (platform: string) => Promise<void>;
  fetchSyncProgress: (taskId: string) => Promise<void>;
  fetchSyncResult: (taskId: string) => Promise<void>;
  fetchSyncHistory: () => Promise<void>;
  fetchSyncSettings: () => Promise<void>;
  updateSyncSettings: (data: Partial<SyncSetting>) => Promise<void>;
  fetchClassifyRules: () => Promise<void>;
  addRule: (data: Partial<ClassifyRule>) => Promise<void>;
  updateRule: (id: string, data: Partial<ClassifyRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  syncTasks: [],
  currentTask: null,
  syncSettings: null,
  classifyRules: [],
  syncedBills: [],
  loading: false,

  executeSync: async (platform: string) => {
    set({ loading: true });
    try {
      await syncApi.executeSync(platform);
      set({ loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchSyncProgress: async (taskId: string) => {
    try {
      const res = await syncApi.getSyncProgress(taskId);
      set({ currentTask: res.data.data });
    } catch {
      // 忽略
    }
  },

  fetchSyncResult: async (taskId: string) => {
    set({ loading: true });
    try {
      const res = await syncApi.getSyncResult(taskId);
      set({ syncedBills: res.data.data.bills || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchSyncHistory: async () => {
    set({ loading: true });
    try {
      const res = await syncApi.getSyncHistory();
      set({ syncTasks: res.data.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchSyncSettings: async () => {
    try {
      const res = await syncApi.getSyncSettings();
      set({ syncSettings: res.data.data });
    } catch {
      // 忽略
    }
  },

  updateSyncSettings: async (data: Partial<SyncSetting>) => {
    try {
      const res = await syncApi.updateSyncSettings(data);
      set({ syncSettings: res.data.data });
    } catch {
      // 忽略
    }
  },

  fetchClassifyRules: async () => {
    set({ loading: true });
    try {
      const res = await syncApi.getClassifyRules();
      set({ classifyRules: res.data.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addRule: async (data: Partial<ClassifyRule>) => {
    await syncApi.addClassifyRule(data);
    await get().fetchClassifyRules();
  },

  updateRule: async (id: string, data: Partial<ClassifyRule>) => {
    await syncApi.updateClassifyRule(id, data);
    await get().fetchClassifyRules();
  },

  deleteRule: async (id: string) => {
    await syncApi.deleteClassifyRule(id);
    await get().fetchClassifyRules();
  },
}));