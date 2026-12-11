import axios from "axios";

const DEFAULT_API_URL = "http://localhost:8080";

const normalizeBaseUrl = (url) => {
  const value = String(url || DEFAULT_API_URL).trim();

  return value
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
};

const API_BASE_URL = normalizeBaseUrl(
  process.env.REACT_APP_API_URL || DEFAULT_API_URL
);

const authClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});

/* =========================================================
   ROLE NORMALIZATION
   ========================================================= */

const normalizeRole = (role) => {
  let value = role;

  if (Array.isArray(value)) {
    value = value[0];
  }

  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "");
};

/* =========================================================
   REGISTRATION PAYLOAD
   ========================================================= */

const normalizeRegisterPayload = (data = {}) => {
  const username =
    data.username ??
    data.userName ??
    data.userId ??
    "";

  const email =
    data.email ??
    "";

  const password =
    data.password ??
    "";

  const role =
    data.role ??
    "RESOURCE_CONTRIBUTOR";

  return {
    username: String(username).trim(),

    email: String(email).trim(),

    password: String(password),

    role: normalizeRole(role),
  };
};

/* =========================================================
   LOGIN PAYLOAD
   ========================================================= */

const normalizeLoginPayload = (credentials = {}) => {
  return {
    email: String(
      credentials.email ?? ""
    ).trim(),

    password: String(
      credentials.password ?? ""
    ),
  };
};

/* =========================================================
   VALIDATION
   ========================================================= */

const validateRegisterPayload = (payload) => {
  if (!payload.username) {
    throw new Error("Username is required.");
  }

  if (payload.username.length < 3) {
    throw new Error(
      "Username must contain at least 3 characters."
    );
  }

  if (!payload.email) {
    throw new Error("Email is required.");
  }

  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(payload.email)) {
    throw new Error(
      "Please enter a valid email address."
    );
  }

  if (!payload.password) {
    throw new Error("Password is required.");
  }

  if (payload.password.length < 6) {
    throw new Error(
      "Password must contain at least 6 characters."
    );
  }

  const validRoles = [
    "STRATEGIC_DIRECTOR",
    "DEPARTMENT_HEAD",
    "PROJECT_MANAGER",
    "RESOURCE_CONTRIBUTOR",
    "FINANCE_OFFICER",
  ];

  if (!validRoles.includes(payload.role)) {
    throw new Error(
      "Invalid account role selected."
    );
  }

  return true;
};

const validateLoginPayload = (payload) => {
  if (!payload.email) {
    throw new Error("Email is required.");
  }

  if (!payload.password) {
    throw new Error("Password is required.");
  }

  return true;
};

/* =========================================================
   API ERROR HANDLING
   ========================================================= */

const getAuthErrorMessage = (error, fallbackMessage) => {
  if (!error) {
    return fallbackMessage;
  }

  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT"
  ) {
    return "The authentication request timed out. Please try again.";
  }

  if (!error.response) {
    return "Unable to connect to the server. Please make sure the backend is running.";
  }

  const status = error.response.status;
  const data = error.response.data;

  if (status === 400) {
    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data?.message) {
      return data.message;
    }

    return "Invalid registration or login details.";
  }

  if (status === 401) {
    return "Invalid email or password.";
  }

  if (status === 403) {
    return "You are not authorized to perform this authentication request.";
  }

  if (status === 404) {
    return "Authentication service endpoint was not found. Please check the backend configuration.";
  }

  if (status === 409) {
    if (data?.message) {
      return data.message;
    }

    return "An account with these details already exists.";
  }

  if (status >= 500) {
    return "The authentication server is currently unavailable. Please try again later.";
  }

  if (data?.message) {
    return data.message;
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return fallbackMessage;
};

/* =========================================================
   LOGIN
   ========================================================= */

const login = async (credentials = {}) => {
  const payload =
    normalizeLoginPayload(credentials);

  validateLoginPayload(payload);

  try {
    const response = await authClient.post(
      "/api/auth/login",
      payload
    );

    return response;
  } catch (error) {
    const message = getAuthErrorMessage(
      error,
      "Unable to login. Please try again."
    );

    error.userMessage = message;

    throw error;
  }
};

/* =========================================================
   REGISTER
   ========================================================= */

const register = async (userData = {}) => {
  const payload =
    normalizeRegisterPayload(userData);

  validateRegisterPayload(payload);

  try {
    const response = await authClient.post(
      "/api/auth/register",
      payload
    );

    return response;
  } catch (error) {
    const message = getAuthErrorMessage(
      error,
      "Unable to register user. Please try again."
    );

    error.userMessage = message;

    throw error;
  }
};

/* =========================================================
   RESPONSE HELPERS
   ========================================================= */

const getResponseData = (response) => {
  return response?.data ?? null;
};

const getTokenFromResponse = (response) => {
  const data = getResponseData(response);

  if (!data) {
    return null;
  }

  return (
    data.token ??
    data.accessToken ??
    data.access_token ??
    data.jwt ??
    null
  );
};

const getUserFromResponse = (response) => {
  const data = getResponseData(response);

  if (!data) {
    return null;
  }

  return (
    data.user ??
    data.userDetails ??
    data.account ??
    null
  );
};

/* =========================================================
   EXPORTS
   ========================================================= */

const authService = {
  login,
  register,
  normalizeRole,
  normalizeLoginPayload,
  normalizeRegisterPayload,
  validateLoginPayload,
  validateRegisterPayload,
  getAuthErrorMessage,
  getResponseData,
  getTokenFromResponse,
  getUserFromResponse,
};

export {
  login,
  register,
  normalizeRole,
  normalizeLoginPayload,
  normalizeRegisterPayload,
  validateLoginPayload,
  validateRegisterPayload,
  getAuthErrorMessage,
  getResponseData,
  getTokenFromResponse,
  getUserFromResponse,
};

export default authService;