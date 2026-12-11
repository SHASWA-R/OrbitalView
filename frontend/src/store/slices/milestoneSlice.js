import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import milestoneService from "../../services/milestoneService";

export const fetchMilestones = createAsyncThunk(
  "milestones/fetch",
  async (projectId, { rejectWithValue }) => {
    try {
      return await milestoneService.getByProject(
        projectId
      );
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          "Failed to fetch milestones"
      );
    }
  }
);

const milestoneSlice = createSlice({
  name: "milestones",

  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(
        fetchMilestones.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchMilestones.fulfilled,
        (state, action) => {
          state.loading = false;

          state.items = Array.isArray(
            action.payload
          )
            ? action.payload
            : action.payload?.content || [];
        }
      )

      .addCase(
        fetchMilestones.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to fetch milestones";
        }
      );
  },
});

export default milestoneSlice.reducer;