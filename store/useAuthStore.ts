import { create } from "zustand";
import api, {
  clearToken,
  getToken,
  setToken,
  type ApiError,
} from "@/lib/api";
import type { AuthResponse, User } from "@/types";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  location?: string;
}

interface LoginResult {
  needsVerification: boolean;
  email?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  initialized: boolean;

  register: (payload: RegisterPayload) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  resendOTP: (email: string) => Promise<void>;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  getMe: () => Promise<void>;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  initialized: false,

  // POST /auth/register — creates the account and triggers an OTP.
  // No token is returned yet; the user must verify first.
  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      await api.post("/auth/register", payload);
      set({ isLoading: false });
    } catch (error) {
      const message = (error as ApiError).message;
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  // POST /auth/verify — confirms the OTP and returns the auth token.
  verifyOTP: async (email, otp) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post<{ data: AuthResponse }>("/auth/verify", {
        email,
        otp,
      });
      setToken(data.data.token);
      set({
        user: data.data.user,
        token: data.data.token,
        isAuthenticated: true,
        isLoading: false,
        initialized: true,
      });
    } catch (error) {
      const message = (error as ApiError).message;
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  // POST /auth/resend-otp — issues a fresh OTP for an unverified account.
  resendOTP: async (email) => {
    await api.post("/auth/resend-otp", { email });
  },

  // POST /auth/login — returns a token, or flags that verification is needed.
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post<{ data: AuthResponse }>("/auth/login", {
        email,
        password,
      });
      setToken(data.data.token);
      set({
        user: data.data.user,
        token: data.data.token,
        isAuthenticated: true,
        isLoading: false,
        initialized: true,
      });
      return { needsVerification: false };
    } catch (error) {
      const apiError = error as ApiError;
      set({ isLoading: false });
      // Unverified accounts respond with 403 + needsVerification.
      if (apiError.data?.needsVerification) {
        return {
          needsVerification: true,
          email: apiError.data.email ?? email,
        };
      }
      set({ error: apiError.message });
      throw error;
    }
  },

  logout: () => {
    clearToken();
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  // GET /auth/me — loads the current user using the stored token.
  getMe: async () => {
    const { data } = await api.get<{ data: User }>("/auth/me");
    set({
      user: data.data,
      isAuthenticated: true,
      initialized: true,
    });
  },

  // On app load: if a token exists, hydrate the user; otherwise mark ready.
  loadUser: async () => {
    const token = getToken();
    if (!token) {
      set({ isAuthenticated: false, initialized: true });
      return;
    }
    set({ token });
    try {
      const { data } = await api.get<{ data: User }>("/auth/me");
      set({
        user: data.data,
        token,
        isAuthenticated: true,
        initialized: true,
      });
    } catch {
      clearToken();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        initialized: true,
      });
    }
  },
}));
