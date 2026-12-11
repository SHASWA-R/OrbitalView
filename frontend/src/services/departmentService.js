import api from "./api";

const departmentService = {
  getAll: async (params = { page: 0, size: 5 }) => {
    const response = await api.get("/departments", {
      params,
    });

    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(
      `/departments/${id}`
    );

    return response.data;
  },

  create: async (data) => {
    const response = await api.post(
      "/departments",
      data
    );

    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(
      `/departments/${id}`,
      data
    );

    return response.data;
  },

  remove: async (id) => {
    await api.delete(`/departments/${id}`);
    return id;
  },

  updateBudget: async (id, budget) => {
    const response = await api.post(
      `/departments/${id}/budget`,
      {
        totalAnnualBudget: budget,
      }
    );

    return response.data;
  },
};

export default departmentService;