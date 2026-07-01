import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: number;
  username: string;
  role: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  csrfToken: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User, csrfToken?: string) => void;
  logout: () => void;
  register: (token: string, user: User, csrfToken?: string) => void;
  setCsrfToken: (csrfToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      csrfToken: null,
      isAuthenticated: false,
      login: (token, user, csrfToken) =>
        set({
          user,
          token,
          csrfToken,
          isAuthenticated: true
        }),
      logout: () =>
        set({
          user: null,
          token: null,
          csrfToken: null,
          isAuthenticated: false
        }),
      register: (token, user, csrfToken) =>
        set({
          user,
          token,
          csrfToken,
          isAuthenticated: true
        }),
      setCsrfToken: (csrfToken) =>
        set({ csrfToken })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
      onRehydrateStorage: () => (state) => {
        if (state?.token && state?.user) {
          useAuthStore.getState().login(state.token, state.user);
        }
      }
    }
  )
);