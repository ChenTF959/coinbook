import { create } from 'zustand';
import EncryptedStorage from 'react-native-encrypted-storage';
import { User } from '../types';
import { authApi } from '../services/api';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isLoggedIn: boolean;
  loading: boolean;

  login: (phone: string, password: string) => Promise<void>;
  register: (phone: string, password: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuthToken: () => Promise<void>;
  setUser: (user: User) => void;
  loadTokenFromStorage: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  refreshToken: null,
  user: null,
  isLoggedIn: false,
  loading: true,

  login: async (phone: string, password: string) => {
    const res = await authApi.login(phone, password);
    const { token, refreshToken, user } = res.data.data;
    await EncryptedStorage.setItem(TOKEN_KEY, token);
    await EncryptedStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    await EncryptedStorage.setItem(USER_KEY, JSON.stringify(user));
    set({ token, refreshToken, user, isLoggedIn: true });
  },

  register: async (phone: string, password: string, code: string) => {
    const res = await authApi.register(phone, password, code);
    const { token, refreshToken, user } = res.data.data;
    await EncryptedStorage.setItem(TOKEN_KEY, token);
    await EncryptedStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    await EncryptedStorage.setItem(USER_KEY, JSON.stringify(user));
    set({ token, refreshToken, user, isLoggedIn: true });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // 忽略请求错误
    }
    await EncryptedStorage.removeItem(TOKEN_KEY);
    await EncryptedStorage.removeItem(REFRESH_TOKEN_KEY);
    await EncryptedStorage.removeItem(USER_KEY);
    set({ token: null, refreshToken: null, user: null, isLoggedIn: false });
  },

  refreshAuthToken: async () => {
    const currentRefreshToken = get().refreshToken;
    if (!currentRefreshToken) return;
    const res = await authApi.refreshToken(currentRefreshToken);
    const { token, refreshToken } = res.data.data;
    await EncryptedStorage.setItem(TOKEN_KEY, token);
    await EncryptedStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    set({ token, refreshToken });
  },

  setUser: (user: User) => {
    set({ user });
  },

  loadTokenFromStorage: async () => {
    try {
      const token = await EncryptedStorage.getItem(TOKEN_KEY);
      const refreshToken = await EncryptedStorage.getItem(REFRESH_TOKEN_KEY);
      const userStr = await EncryptedStorage.getItem(USER_KEY);
      if (token && userStr) {
        const user = JSON.parse(userStr) as User;
        set({ token, refreshToken, user, isLoggedIn: true, loading: false });
      } else {
        set({ loading: false });
      }
    } catch {
      set({ loading: false });
    }
  },
}));