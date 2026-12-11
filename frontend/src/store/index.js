import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import departmentReducer from "./slices/departmentSlice";
import projectReducer from "./slices/projectSlice";
import statsReducer from "./slices/statsSlice";
import milestoneReducer from "./slices/milestoneSlice";
import allocationReducer from "./slices/allocationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    departments: departmentReducer,
    projects: projectReducer,
    stats: statsReducer,
    milestones: milestoneReducer,
    allocations: allocationReducer,
  },
});

export default store;