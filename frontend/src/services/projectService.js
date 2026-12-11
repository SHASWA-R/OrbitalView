import api from "./api";

const projectService = {
  getAll: async (params = { page: 0, size: 5 }) => {
    const response = await api.get("/projects", {
      params,
    });

    return response.data;
  },

  create: async (data) => {
    const response = await api.post(
      "/projects",
      data
    );

    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(
      `/projects/${id}`,
      data
    );

    return response.data;
  },

  remove: async (id) => {
    await api.delete(`/projects/${id}`);

    return id;
  },

  checkStatuses: async () => {
    const response = await api.post(
      "/projects/check-statuses"
    );

    return response.data;
  },
};

export default projectService;