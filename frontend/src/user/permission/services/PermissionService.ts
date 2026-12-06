import axios from "axios";
import type { Permission, PermissionPage } from "../types/Permission";

const BASE_URL = import.meta.env.VITE_API_URL;

export const PermissionService = {
  async getAllPermissionsByPermissionName(
    permissionName: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<PermissionPage>(
      BASE_URL + "/api/v1/permissions/permissionName",
      {
        params: {
          permissionName,
          page,
          size,
        },
      },
    );

    return response.data;
  },

  // -> GET ENDPOINTS
  async getAllPermissions() {
    const response = await axios.get<Permission[]>(
      BASE_URL + "/api/v1/permissions",
    );
    return response.data;
  },
};
