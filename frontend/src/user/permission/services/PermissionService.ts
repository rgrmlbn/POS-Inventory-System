import axios from "axios";
import type { Permission } from "../types/Permission";

const BASE_URL = import.meta.env.VITE_API_URL;

export const PermissionService = {
  async getAllPermissions() {
    const response = await axios.get<Permission[]>(
      BASE_URL + "/api/v1/permissions",
    );
    return response.data;
  },
};
