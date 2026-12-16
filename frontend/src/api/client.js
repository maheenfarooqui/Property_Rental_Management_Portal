import axios from "axios";

const TOKEN_KEY = "rental_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext listens for this event and logs the user out
api.interceptors.response.use(undefined, (error) => {
  const { status, data } = error.response || {};
  const sessionEnded = status === 401 || (status === 403 && /suspended/i.test(data?.message));
  if (sessionEnded && getToken()) {
    window.dispatchEvent(new CustomEvent("session-ended", { detail: data?.message }));
  }
  return Promise.reject(error);
});

export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.code === "ERR_NETWORK"
    ? "Cannot reach the server. Check that the backend is running."
    : "Something went wrong, please try again");

export default api;
