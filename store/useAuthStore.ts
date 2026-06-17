import { create } from "zustand";
import api, { clearToken, setToken } from "@/lib/api";
import type { AuthResponse, User } from "@/types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    location?: string;
  }) => Promise<void>;
  loadUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  loading: false,
  initialized: false,

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await api.post<{ data: AuthResponse }>("/auth/login", {
        email,
        password,
      });
      setToken(data.data.token);
      set({ user: data.data.user, isAuthenticated: true, loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  signup: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await api.post<{ data: AuthResponse }>(
        "/auth/register",
        payload
      );
      setToken(data.data.token);
      set({ user: data.data.user, isAuthenticated: true, loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  loadUser: async () => {
    try {
      const { data } = await api.get<{ data: User }>("/auth/me");
      set({ user: data.data, isAuthenticated: true, initialized: true });
    } catch {
      set({ user: null, isAuthenticated: false, initialized: true });
    }
  },

  logout: () => {
    clearToken();
    set({ user: null, isAuthenticated: false });
  },
}));
