import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import projectService from "../../services/projectService";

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
        totalPages: Math.max(
          1,
          Math.ceil(payload.length / 5)
        ),
        totalElements: payload.length,
        currentPage: 0,
      },
    };
  }

  const items =
    Array.isArray(payload?.content)
      ? payload.content
      : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.projects)
          ? payload.projects
          : [];

  const totalElements = Number(
    payload?.totalElements ??
      payload?.totalCount ??
      payload?.total ??
      items.length
  );

  return {
    items,

    pagination: {
      totalPages: Math.max(
        1,
        Number(
          payload?.totalPages ??
            Math.ceil(
              totalElements / 5
            )
        )
      ),

      totalElements,

      currentPage: Number(
        payload?.number ??
          payload?.currentPage ??
          0
      ),
    },
  };
};

// =========================================================
// FETCH PROJECTS
// =========================================================

export const fetchProjects =
  createAsyncThunk(
    "projects/fetchAll",

    async (
      params = {
        page: 0,
        size: 5,
      },
      { rejectWithValue }
    ) => {
      try {
        return await projectService.getAll(
          params
        );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,
            "Failed to fetch projects"
          )
        );
      }
    }
  );

// =========================================================
// CREATE PROJECT
// =========================================================

export const createProject =
  createAsyncThunk(
    "projects/create",

    async (
      data,
      { rejectWithValue }
    ) => {
      try {
        return await projectService.create(
          data
        );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,
            "Failed to create project"
          )
        );
      }
    }
  );

// =========================================================
// UPDATE PROJECT
// =========================================================

export const updateProject =
  createAsyncThunk(
    "projects/update",

    async (
      { id, data },
      { rejectWithValue }
    ) => {
      try {
        return await projectService.update(
          id,
          data
        );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,
            "Failed to update project"
          )
        );
      }
    }
  );

// =========================================================
// DELETE PROJECT
// =========================================================

export const deleteProject =
  createAsyncThunk(
    "projects/delete",

    async (
      id,
      { rejectWithValue }
    ) => {
      try {
        await projectService.remove(id);

        return id;
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,
            "Failed to delete project"
          )
        );
      }
    }
  );

// =========================================================
// PROJECT SLICE
// =========================================================

const projectSlice = createSlice({
  name: "projects",

  initialState: {
    items: [],

    pagination: {
      totalPages: 0,
      totalElements: 0,
      currentPage: 0,
    },

    loading: false,

    error: null,

    filterStatus: "ALL",
  },

  reducers: {

    setFilterStatus: (
      state,
      action
    ) => {
      state.filterStatus =
        action.payload;
    },

    clearProjectError: (
      state
    ) => {
      state.error = null;
    },
  },

  extraReducers: (
    builder
  ) => {

    // =====================================================
    // FETCH
    // =====================================================

    builder
      .addCase(
        fetchProjects.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchProjects.fulfilled,
        (
          state,
          action
        ) => {

          const normalized =
            normalizePageResponse(
              action.payload
            );

          state.loading = false;

          state.items =
            normalized.items;

          state.pagination =
            normalized.pagination;
        }
      )

      .addCase(
        fetchProjects.rejected,
        (
          state,
          action
        ) => {

          state.loading = false;

          state.error =
            action.payload ||
            "Failed to fetch projects";
        }
      );

    // =====================================================
    // CREATE
    // =====================================================

    builder
      .addCase(
        createProject.pending,
        (state) => {

          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        createProject.fulfilled,
        (
          state,
          action
        ) => {

          state.loading = false;

          if (action.payload) {

            state.items.unshift(
              action.payload
            );

            state.pagination.totalElements += 1;
          }
        }
      )

      .addCase(
        createProject.rejected,
        (
          state,
          action
        ) => {

          state.loading = false;

          state.error =
            action.payload ||
            "Failed to create project";
        }
      );

    // =====================================================
    // UPDATE
    // =====================================================

    builder
      .addCase(
        updateProject.pending,
        (state) => {

          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        updateProject.fulfilled,
        (
          state,
          action
        ) => {

          state.loading = false;

          const updated =
            action.payload;

          if (!updated) {
            return;
          }

          const index =
            state.items.findIndex(
              (project) =>
                project.id ===
                updated.id
            );

          if (index !== -1) {

            state.items[index] =
              updated;
          }
        }
      )

      .addCase(
        updateProject.rejected,
        (
          state,
          action
        ) => {

          state.loading = false;

          state.error =
            action.payload ||
            "Failed to update project";
        }
      );

    // =====================================================
    // DELETE
    // =====================================================

    builder
      .addCase(
        deleteProject.pending,
        (state) => {

          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        deleteProject.fulfilled,
        (
          state,
          action
        ) => {

          state.loading = false;

          state.items =
            state.items.filter(
              (project) =>
                project.id !==
                action.payload
            );

          state.pagination.totalElements =
            Math.max(
              0,
              state.pagination
                .totalElements - 1
            );
        }
      )

      .addCase(
        deleteProject.rejected,
        (
          state,
          action
        ) => {

          state.loading = false;

          state.error =
            action.payload ||
            "Failed to delete project";
        }
      );
  },
});

export const {
  setFilterStatus,
  clearProjectError,
} = projectSlice.actions;

export default projectSlice.reducer;