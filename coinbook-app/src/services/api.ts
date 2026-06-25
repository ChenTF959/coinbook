import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import EncryptedStorage from 'react-native-encrypted-storage';
import { API_BASE_URL } from '../utils/constants';
import { ApiResponse, PageResult, BillQueryParams } from '../types';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：添加 Authorization header
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await EncryptedStorage.getItem(TOKEN_KEY);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // 忽略读取 token 错误
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 响应拦截器：处理 401 刷新 token 及错误
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await EncryptedStorage.getItem(REFRESH_TOKEN_KEY);
        if (refreshToken) {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          const { token: newToken, refreshToken: newRefreshToken } = res.data.data;
          await EncryptedStorage.setItem(TOKEN_KEY, newToken);
          await EncryptedStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return api(originalRequest);
        }
      } catch {
        await EncryptedStorage.removeItem(TOKEN_KEY);
        await EncryptedStorage.removeItem(REFRESH_TOKEN_KEY);
      }
    }

    return Promise.reject(error);
  },
);

// ==================== Auth API ====================

export const authApi = {
  login: (phone: string, password: string) =>
    api.post<ApiResponse<{ token: string; refreshToken: string; user: any }>>('/auth/login', { phone, password }),

  register: (phone: string, password: string, code: string) =>
    api.post<ApiResponse<{ token: string; refreshToken: string; user: any }>>('/auth/register', { phone, password, code }),

  refreshToken: (refreshToken: string) =>
    api.post<ApiResponse<{ token: string; refreshToken: string }>>('/auth/refresh', { refreshToken }),

  sendCode: (phone: string) =>
    api.post<ApiResponse<null>>('/auth/send-code', { phone }),

  logout: () =>
    api.post<ApiResponse<null>>('/auth/logout'),
};

// ==================== Bill API ====================

export const billApi = {
  createBill: (data: any) =>
    api.post<ApiResponse<any>>('/bills', data),

  getBills: (params: BillQueryParams) =>
    api.get<ApiResponse<PageResult<any>>>('/bills', { params }),

  getBillById: (id: string) =>
    api.get<ApiResponse<any>>(`/bills/${id}`),

  updateBill: (id: string, data: any) =>
    api.put<ApiResponse<any>>(`/bills/${id}`, data),

  deleteBill: (id: string) =>
    api.delete<ApiResponse<null>>(`/bills/${id}`),

  batchOperation: (ids: string[], operation: string) =>
    api.post<ApiResponse<any>>('/bills/batch', { ids, operation }),
};

// ==================== Sync API ====================

export const syncApi = {
  executeSync: (platform: string) =>
    api.post<ApiResponse<any>>('/sync/execute', { platform }),

  getSyncProgress: (taskId: string) =>
    api.get<ApiResponse<any>>(`/sync/progress/${taskId}`),

  getSyncResult: (taskId: string) =>
    api.get<ApiResponse<any>>(`/sync/result/${taskId}`),

  getSyncHistory: () =>
    api.get<ApiResponse<any[]>>('/sync/history'),

  getSyncSettings: () =>
    api.get<ApiResponse<any>>('/sync/settings'),

  updateSyncSettings: (data: any) =>
    api.put<ApiResponse<any>>('/sync/settings', data),

  getClassifyRules: () =>
    api.get<ApiResponse<any[]>>('/sync/classify-rules'),

  addClassifyRule: (data: any) =>
    api.post<ApiResponse<any>>('/sync/classify-rules', data),

  updateClassifyRule: (id: string, data: any) =>
    api.put<ApiResponse<any>>(`/sync/classify-rules/${id}`, data),

  deleteClassifyRule: (id: string) =>
    api.delete<ApiResponse<null>>(`/sync/classify-rules/${id}`),
};

// ==================== Stats API ====================

export const statsApi = {
  getOverview: (params?: { startDate?: string; endDate?: string }) =>
    api.get<ApiResponse<any>>('/stats/overview', { params }),

  getCategoryStats: (params?: { startDate?: string; endDate?: string; type?: number }) =>
    api.get<ApiResponse<any[]>>('/stats/category', { params }),

  getTrend: (params?: { startDate?: string; endDate?: string; type?: number }) =>
    api.get<ApiResponse<any[]>>('/stats/trend', { params }),
};

// ==================== Category API ====================

export const categoryApi = {
  getCategories: (params?: { type?: number }) =>
    api.get<ApiResponse<any[]>>('/categories', { params }),

  createCategory: (data: any) =>
    api.post<ApiResponse<any>>('/categories', data),

  updateCategory: (id: string, data: any) =>
    api.put<ApiResponse<any>>(`/categories/${id}`, data),

  deleteCategory: (id: string) =>
    api.delete<ApiResponse<null>>(`/categories/${id}`),
};

// ==================== Account API ====================

export const accountApi = {
  getAccounts: () =>
    api.get<ApiResponse<any[]>>('/accounts'),

  createAccount: (data: any) =>
    api.post<ApiResponse<any>>('/accounts', data),

  updateAccount: (id: string, data: any) =>
    api.put<ApiResponse<any>>(`/accounts/${id}`, data),

  deleteAccount: (id: string) =>
    api.delete<ApiResponse<null>>(`/accounts/${id}`),
};

// ==================== Budget API ====================

export const budgetApi = {
  getBudgets: (params?: { month?: string }) =>
    api.get<ApiResponse<any>>('/budgets', { params }),

  setBudget: (data: any) =>
    api.post<ApiResponse<any>>('/budgets', data),
};

// ==================== User API ====================

export const userApi = {
  getProfile: () =>
    api.get<ApiResponse<any>>('/user/profile'),

  updateProfile: (data: any) =>
    api.put<ApiResponse<any>>('/user/profile', data),
};

export default api;