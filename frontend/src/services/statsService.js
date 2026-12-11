import api from "./api";

const statsService = {
  getDashboard: async () => {
    const response = await api.get(
      "/stats/dashboard"
    );

    return response.data;
  },

  getGlobalSummary: async () => {
    const response = await api.get(
      "/reports/global-summary"
    );

    return response.data;
  },
};

export default statsService;