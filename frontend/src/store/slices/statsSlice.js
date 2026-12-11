import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import statsService from "../../services/statsService";

const defaultStats = {
  totalProjects: 0,
  activeProjects: 0,
  totalDepartments: 0,
  totalBudget: 0,
};

const getErrorMessage = (
  error,
  fallback
) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

export const fetchGlobalStats = createAsyncThunk(
  "stats/fetchGlobal",
  async (_, { rejectWithValue }) => {
    try {
      return await statsService.getDashboard();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Failed to fetch stats"
        )
      );
    }
  }
);

export const fetchGlobalSummary = createAsyncThunk(
  "stats/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await statsService.getGlobalSummary();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Failed to fetch summary"
        )
      );
    }
  }
);

const statsSlice = createSlice({
  name: "stats",

  initialState: {
    data: defaultStats,
    summary: null,
    loading: false,
    error: null,
  },

  reducers: {
    clearStatsError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(
        fetchGlobalStats.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchGlobalStats.fulfilled,
        (state, action) => {
          state.loading = false;
          state.data = {
            ...defaultStats,
            ...(action.payload || {}),
          };
        }
      )

      .addCase(
        fetchGlobalStats.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to fetch stats";
        }
      )

      .addCase(
        fetchGlobalSummary.fulfilled,
        (state, action) => {
          state.summary = action.payload;
        }
      )

      .addCase(
        fetchGlobalSummary.rejected,
        (state, action) => {
          state.error =
            action.payload ||
            "Failed to fetch summary";
        }
      );
  },
});

export const { clearStatsError } =
  statsSlice.actions;

export default statsSlice.reducer;