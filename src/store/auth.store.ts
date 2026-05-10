import { create } from 'zustand';
import { tokenStorage } from '../api/client';
import { authApi } from '../api/auth.api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  initialized: boolean;
  init: () => Promise<void>;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: tokenStorage.get(),
  loading: false,
  initialized: false,
  init: async () => {
    const token = tokenStorage.get();
    if (!token) {
      set({ initialized: true });
      return;
    }
    set({ loading: true });
    try {
      const user = await authApi.me();
      set({ user, token, loading: false, initialized: true });
    } catch {
      tokenStorage.clear();
      set({ user: null, token: null, loading: false, initialized: true });
    }
  },
  setSession: (token, user) => {
    tokenStorage.set(token);
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    tokenStorage.clear();
    set({ user: null, token: null });
  },
}));
