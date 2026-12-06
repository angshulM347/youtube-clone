import axios from "axios";

export const TOKEN_KEY = "vidtube_token";
export const USER_KEY = "vidtube_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach the JWT to every request when the user is signed in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Pulls a readable message (and per-field errors) out of an axios error.
export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ERR_NETWORK") return "Cannot reach the server. Is the backend running?";
  return error?.message || fallback;
};

export const getFieldErrors = (error) => error?.response?.data?.errors || {};

export default api;
