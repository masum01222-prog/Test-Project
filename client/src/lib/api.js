import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const api = axios.create({ baseURL: `${API_URL}/api` });

const TOKEN_KEY = "adminToken";

export const getToken = () =>
  typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => window.localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => window.localStorage.removeItem(TOKEN_KEY);

// Attach the admin JWT to every request when present
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn axios errors into a readable message
export const errorMessage = (err) =>
  err?.response?.data?.message ||
  (err?.request && !err?.response ? "Cannot reach the server. Is the backend running?" : null) ||
  err?.message ||
  "Something went wrong";

export const formatPrice = (n) =>
  `৳${Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export default api;
