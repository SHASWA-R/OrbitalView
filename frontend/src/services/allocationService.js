import api from "./api";

const allocationService = {
  assign: async (data) => {
    if (!data) {
      throw new Error(
        "Resource assignment data is required"
      );
    }

    const response = await api.post(
      "/resources/assign",
      data
    );

    return response.data;
  },

  getByProject: async (projectId) => {
    if (!projectId) {
      throw new Error(
        "Project ID is required"
      );
    }

    const response = await api.get(
      `/allocations/project/${projectId}`
    );

    return response.data;
  },
};

export default allocationService;