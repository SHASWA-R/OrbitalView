import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import departmentService from "../../services/departmentService";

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

const normalizePageResponse = (payload) => {
  if (Array.isArray(payload)) {
    return {
      items: payload,
      pagination: {
        totalPages: 1,
        totalElements: payload.length,
        currentPage: 0,
      },
    };
  }

  const items = Array.isArray(payload?.content)
    ? payload.content
    : Array.isArray(payload?.items)
      ? payload.items
      : [];

  return {
    items,
    pagination: {
      totalPages: Number(payload?.totalPages ?? 1),
      totalElements: Number(
        payload?.totalElements ?? items.length
      ),
      currentPage: Number(
        payload?.number ?? payload?.currentPage ?? 0
      ),
    },
  };
};

export const fetchDepartments = createAsyncThunk(
  "departments/fetchAll",
  async (
    params = { page: 0, size: 5 },
    { rejectWithValue }
  ) => {
    try {
      return await departmentService.getAll(params);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Failed to fetch departments"
        )
      );
    }
  }
);

export const createDepartment = createAsyncThunk(
  "departments/create",
  async (data, { rejectWithValue }) => {
    try {
      return await departmentService.create(data);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Failed to create department"
        )
      );
    }
  }
);

export const updateDepartment = createAsyncThunk(
  "departments/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await departmentService.update(id, data);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Failed to update department"
        )
      );
    }
  }
);

export const deleteDepartment = createAsyncThunk(
  "departments/delete",
  async (id, { rejectWithValue }) => {
    try {
      await departmentService.remove(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Failed to delete department"
        )
      );
    }
  }
);

const departmentSlice = createSlice({
  name: "departments",

  initialState: {
    items: [],
    pagination: {
      totalPages: 0,
      totalElements: 0,
      currentPage: 0,
    },
    loading: false,
    error: null,
    searchQuery: "",
  },

  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },

    clearDepartmentError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(
        fetchDepartments.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchDepartments.fulfilled,
        (state, action) => {
          const normalized =
            normalizePageResponse(
              action.payload
            );

          state.loading = false;
          state.items = normalized.items;
          state.pagination = normalized.pagination;
        }
      )

      .addCase(
        fetchDepartments.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to fetch departments";
        }
      )

      .addCase(
        createDepartment.fulfilled,
        (state, action) => {
          if (action.payload) {
            state.items.unshift(action.payload);
            state.pagination.totalElements += 1;
          }
        }
      )

      .addCase(
        updateDepartment.fulfilled,
        (state, action) => {
          const updated = action.payload;

          if (!updated) {
            return;
          }

          const index = state.items.findIndex(
            (department) =>
              department.id === updated.id
          );

          if (index !== -1) {
            state.items[index] = updated;
          }
        }
      )

      .addCase(
        deleteDepartment.fulfilled,
        (state, action) => {
          state.items = state.items.filter(
            (department) =>
              department.id !== action.payload
          );

          state.pagination.totalElements =
            Math.max(
              0,
              state.pagination.totalElements - 1
            );
        }
      );
  },
});

export const {
  setSearchQuery,
  clearDepartmentError,
} = departmentSlice.actions;

export default departmentSlice.reducer;