import axios from "axios";
import type { Permission, PermissionPage } from "../types/Permission";

export const PermissionService = {
  async getAllPermissionsByPermissionName(
    permissionName: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<PermissionPage>(
      "/api/v1/permissions/permissionName",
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
      "/api/v1/permissions",
    );
    return response.data;
  },


  async getMyPermissions() {
    const response = await axios.get<string[]>(
      "/api/v1/permissions/me",
    );
    return response.data;
  }
};
