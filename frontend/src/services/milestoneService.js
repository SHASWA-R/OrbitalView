import api from "./api";

const milestoneService = {
  getByProject: async (projectId) => {
    const response = await api.get(
      `/milestones/project/${projectId}`
    );

    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.put(
      `/milestones/${id}/status`,
      {
        status,
      }
    );

    return response.data;
  },
};

export default milestoneService;