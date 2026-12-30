import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Attach JWT Bearer token automatically on every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("dy_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API errors & handle unauthorized (401) responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === "ERR_NETWORK"
        ? "Cannot reach the Disney Yatra backend server. Make sure the API is running."
        : error.message || "Something went wrong. Please try again.");

    if (status === 401 && localStorage.getItem("dy_token")) {
      localStorage.removeItem("dy_token");
      window.dispatchEvent(new Event("dy:unauthorized"));
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.original = error;
    return Promise.reject(normalizedError);
  }
);

export default api;
