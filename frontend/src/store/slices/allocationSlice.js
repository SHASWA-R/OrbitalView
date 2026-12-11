import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import allocationService from "../../services/allocationService";

const INITIAL_STATE = {
  items: [],
  loading: false,
  error: null,
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Failed to assign resource"
  );
};

export const assignResource = createAsyncThunk(
  "allocations/assign",
  async (data, { rejectWithValue }) => {
    try {
      if (!data) {
        return rejectWithValue(
          "Resource assignment data is required"
        );
      }

      return await allocationService.assign(data);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const allocationSlice = createSlice({
  name: "allocations",

  initialState: INITIAL_STATE,

  reducers: {
    clearAllocationError: (state) => {
      state.error = null;
    },

    clearAllocations: (state) => {
      state.items = [];
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* ---------------------------------------------
         Assign Resource - Request Started
         --------------------------------------------- */
      .addCase(assignResource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      /* ---------------------------------------------
         Assign Resource - Success
         --------------------------------------------- */
      .addCase(assignResource.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        if (action.payload) {
          state.items.push(action.payload);
        }
      })

      /* ---------------------------------------------
         Assign Resource - Failed
         --------------------------------------------- */
      .addCase(assignResource.rejected, (state, action) => {
        state.loading = false;

        state.error =
          action.payload ||
          "Failed to assign resource";
      });
  },
});

export const {
  clearAllocationError,
  clearAllocations,
} = allocationSlice.actions;

export default allocationSlice.reducer;