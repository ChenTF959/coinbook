import { create } from 'zustand';
import { Bill, BillQueryParams, PageResult } from '../types';
import { billApi } from '../services/api';

interface BillState {
  bills: Bill[];
  currentBill: Bill | null;
  loading: boolean;
  pagination: PageResult<Bill> | null;
  queryParams: BillQueryParams;

  setQueryParams: (params: Partial<BillQueryParams>) => void;
  fetchBills: () => Promise<void>;
  fetchBillById: (id: string) => Promise<void>;
  createBill: (data: Partial<Bill>) => Promise<void>;
  updateBill: (id: string, data: Partial<Bill>) => Promise<void>;
  deleteBill: (id: string) => Promise<void>;
  batchOperation: (ids: string[], operation: string) => Promise<void>;
}

const defaultQueryParams: BillQueryParams = {
  page: 1,
  size: 20,
};

export const useBillStore = create<BillState>((set, get) => ({
  bills: [],
  currentBill: null,
  loading: false,
  pagination: null,
  queryParams: { ...defaultQueryParams },

  setQueryParams: (params: Partial<BillQueryParams>) => {
    set((state) => ({
      queryParams: { ...state.queryParams, ...params },
    }));
  },

  fetchBills: async () => {
    const { queryParams } = get();
    set({ loading: true });
    try {
      const res = await billApi.getBills(queryParams);
      const pageResult = res.data.data;
      set({
        bills: pageResult.list,
        pagination: pageResult,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  fetchBillById: async (id: string) => {
    set({ loading: true });
    try {
      const res = await billApi.getBillById(id);
      set({ currentBill: res.data.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  createBill: async (data: Partial<Bill>) => {
    await billApi.createBill(data);
    await get().fetchBills();
  },

  updateBill: async (id: string, data: Partial<Bill>) => {
    await billApi.updateBill(id, data);
    await get().fetchBills();
  },

  deleteBill: async (id: string) => {
    await billApi.deleteBill(id);
    await get().fetchBills();
  },

  batchOperation: async (ids: string[], operation: string) => {
    await billApi.batchOperation(ids, operation);
    await get().fetchBills();
  },
}));