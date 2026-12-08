import axios from "axios";

import type { Dashboard } from "../types/Dashboard";

export const DashboardService = {
  async getDashboardData() {
    const response = await axios.get<Dashboard>(
      "/api/v1/dashboard/all-data",
    );

    return response.data;
  },
};
