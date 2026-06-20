import axios from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "handonme_token";

export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
};

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT to every request when available.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Error shape surfaced to callers: normalized message plus the raw payload
// (so flows like login can read `needsVerification` / `email`).
export interface ApiError extends Error {
  status?: number;
  data?: {
    success?: boolean;
    message?: string;
    needsVerification?: boolean;
    email?: string;
    errors?: { msg: string }[];
  };
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const url: string = error.config?.url || "";

    // Clear an expired/invalid session token, but not for auth endpoints
    // where a 401 just means bad credentials (no token to clear).
    if (status === 401 && typeof window !== "undefined" && !url.includes("/auth/")) {
      clearToken();
    }

    const message =
      data?.message ||
      data?.errors?.[0]?.msg ||
      error.message ||
      "Something went wrong";

    const err = new Error(message) as ApiError;
    err.status = status;
    err.data = data;
    return Promise.reject(err);
  }
);

export default api;
