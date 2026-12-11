import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";
import {
  getSession,
  saveSession,
  clearSession,
} from "../../services/authStorage";

const extractErrorMessage = (
  error,
  fallback = "Login failed"
) => {
  const responseMessage = error?.response?.data?.message;

  if (
    typeof responseMessage === "string" &&
    responseMessage.trim()
  ) {
    return responseMessage.trim();
  }

  const responseError = error?.response?.data?.error;

  if (
    typeof responseError === "string" &&
    responseError.trim()
  ) {
    return responseError.trim();
  }

  if (
    typeof error?.message === "string" &&
    error.message.trim() &&
    error.message.trim().toLowerCase() !== "rejected"
  ) {
    return error.message.trim();
  }

  return fallback;
};

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const username = String(
        credentials?.username ?? ""
      ).trim();

      const password = String(
        credentials?.password ?? ""
      );

      if (!username || !password) {
        return rejectWithValue(
          "Username and password are required."
        );
      }

      const response = await api.post("/auth/login", {
        username,
        password,
      });

      const payload = response?.data || {};
      const backendUser = payload.user || {};

      if (!payload.token) {
        return rejectWithValue(
          payload.message ||
            payload.error ||
            "Authentication failed. No access token received."
        );
      }

      return {
        token: payload.token,
        username:
          payload.username ||
          backendUser.username ||
          username,
        role:
          payload.role ||
          backendUser.role ||
          null,
      };
    } catch (error) {
      return rejectWithValue(
        extractErrorMessage(error)
      );
    }
  }
);

const restoredSession = getSession();

const initialState = {
  user: restoredSession
    ? {
        username: restoredSession.username || "",
        role: restoredSession.role || null,
      }
    : null,

  token: restoredSession?.token || null,
  loading: false,
  error: null,
  initialized: true,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    logout: (state) => {
      clearSession();

      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
    },

    clearError: (state) => {
      state.error = null;
    },

    sessionExpired: (state) => {
      clearSession();

      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = "Session expired";
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(login.fulfilled, (state, action) => {
        const payload = action.payload || {};

        state.loading = false;
        state.token = payload.token || null;

        state.user = {
          username: payload.username || "",
          role: payload.role || null,
        };

        state.error = null;

        if (payload.token) {
          saveSession({
            token: payload.token,
            username: payload.username || "",
            role: payload.role || null,
          });
        }
      })

      .addCase(login.rejected, (state, action) => {
        state.loading = false;

        const message =
          typeof action.payload === "string" &&
          action.payload.trim()
            ? action.payload.trim()
            : extractErrorMessage(
                action.error,
                "Login failed"
              );

        state.error =
          message.toLowerCase() === "rejected"
            ? "Login failed"
            : message;

        state.user = null;
        state.token = null;

        clearSession();
      });
  },
});

export const {
  logout,
  clearError,
  sessionExpired,
} = authSlice.actions;

export default authSlice.reducer;