import axios from "axios";
import { getToken, clearSession } from "./authStorage";

const PUBLIC_PATHS = [
  "/auth/login",
  "/auth/register",
];

const isPublic = (url = "") => {
  const normalizedUrl = String(url).split("?")[0];

  return PUBLIC_PATHS.some((path) =>
    normalizedUrl.startsWith(path)
  );
};

const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    "http://localhost:8080/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const url = config?.url || "";

    if (!isPublic(url)) {
      const token = getToken();

      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

let onUnauthorized = null;

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized =
    typeof handler === "function" ? handler : null;
};

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    if (status === 401 && !isPublic(url)) {
      clearSession();

      if (typeof onUnauthorized === "function") {
        onUnauthorized(error);
      }
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (
  error,
  fallback = "Something went wrong."
) => {
  const backendMessage = error?.response?.data?.message;

  if (
    typeof backendMessage === "string" &&
    backendMessage.trim()
  ) {
    return backendMessage.trim();
  }

  const backendError = error?.response?.data?.error;

  if (
    typeof backendError === "string" &&
    backendError.trim()
  ) {
    return backendError.trim();
  }

  if (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  ) {
    return "The server took too long to respond.";
  }

  if (error?.response?.status === 403) {
    return "Your role is not allowed to do that.";
  }

  if (!error?.response) {
    return "Cannot reach the server. Check that the backend is running.";
  }

  return fallback;
};

export default api;