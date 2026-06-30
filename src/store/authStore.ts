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
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  register: (token: string, user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token, user) =>
        set({
          user,
          token,
          isAuthenticated: true
        }),
      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false
        }),
      register: (token, user) =>
        set({
          user,
          token,
          isAuthenticated: true
        })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token && state?.user) {
          useAuthStore.getState().login(state.token, state.user);
        }
      }
    }
  )
);