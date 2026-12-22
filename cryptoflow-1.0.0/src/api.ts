import axios from "axios";
import { jwtDecode } from "jwt-decode";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export const getMediaUrl = (subpath: string): string => {
  const clean = subpath.replace(/^\/+/, "");
  return `${API_BASE_URL}/media/${clean}`;
};

const API = axios.create({
  baseURL: API_BASE_URL,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem("token");
  if (!token) return false;
  try {
    const decoded = jwtDecode<{ exp?: number }>(token);
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      logoutUser();
      return false;
    }
    return true;
  } catch {
    logoutUser();
    return false;
  }
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail || err.response?.data?.error;
    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
    if (err.message) return err.message;
  } else if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
};

export const registerUser = async (payload: {
  name: string;
  email: string;
  password: string;
}) => {
  try {
    const res = await API.post("/register", payload);
    return res.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err, "Registration failed"));
  }
};

export const loginServices = async (payload: {
  email: string;
  password: string;
}) => {
  try {
    const res = await API.post("/login", payload);
    if (res.data?.access_token) {
      const token = res.data.access_token;
      localStorage.setItem("token", token);
      const decoded = jwtDecode(token);
      localStorage.setItem("user", JSON.stringify(decoded));
      return decoded;
    }
    throw new Error("Invalid response from server");
  } catch (err) {
    throw new Error(extractErrorMessage(err, "Login failed"));
  }
};

export const fetchScanHistory = async () => {
  try {
    const res = await API.get("/api/results/");
    return res.data?.scans || [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      logoutUser();
    }
    throw new Error(extractErrorMessage(err, "Failed to load scan history"));
  }
};

export const clearScanHistory = async () => {
  try {
    const res = await API.delete("/api/results/");
    return res.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err, "Failed to clear scan history"));
  }
};

export const deleteScanRecord = async (scanId: string) => {
  try {
    const res = await API.delete(`/api/results/${scanId}`);
    return res.data;
  } catch (err) {
    throw new Error(extractErrorMessage(err, "Failed to delete scan record"));
  }
};

export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  try {
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export default API;
