import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as authApi from '../api/auth';
import type { LoginPayload, RegisterPayload, UserInfo } from '../types/auth';

interface AuthState {
  token: string | null;
  user: UserInfo | null;
  isLoading: boolean;
  setToken: (token: string | null) => void;
  setUser: (user: UserInfo | null) => void;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<UserInfo>;
  fetchCurrentUser: () => Promise<UserInfo>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isLoading: false,

      setToken: (token) => set({ token }),
      setUser: (user) => set({ user }),

      login: async (payload) => {
        set({ isLoading: true });
        try {
          const { access_token } = await authApi.login(payload);
          set({ token: access_token });
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (payload) => {
        set({ isLoading: true });
        try {
          const user = await authApi.register(payload);
          return user;
        } finally {
          set({ isLoading: false });
        }
      },

      fetchCurrentUser: async () => {
        const user = await authApi.getUserInfo();
        set({ user });
        return user;
      },

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);
