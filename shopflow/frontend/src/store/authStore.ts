import { create } from 'zustand';
import { AuthUser, getStoredUser, logout as apiLogout } from '@/lib/auth';

interface AuthState {
  user: AuthUser | null;
  hydrated: boolean;
  setUser: (user: AuthUser | null) => void;
  hydrate: () => void;
  logout: () => Promise<void>;
  isAuthenticated: () => boolean;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // Toujours null au départ (SSR-safe) — hydraté côté client via hydrate()
  user: null,
  hydrated: false,

  setUser: (user) => {
    set({ user });
    if (user) localStorage.setItem('user', JSON.stringify(user));
  },

  hydrate: () => {
    if (get().hydrated) return;
    const stored = getStoredUser();
    set({ user: stored, hydrated: true });
  },

  logout: async () => {
    await apiLogout();
    set({ user: null });
  },

  isAuthenticated: () => !!get().user,

  hasRole: (role) => get().user?.role === role,
}));
