import axios from "axios";
import type {
  Role,
  RolePage,
  RoleCreateRequest,
  RoleDetailed,
  RolePermissionsRequest,
  RoleUpdateRequest,
} from "../types/Role";

export const RoleService = {
  // -> GET ENDPOINTS
  async getAllRolesByRoleName(
    roleName: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<RolePage>(
      "/api/v1/roles/roleName",
      {
        params: {
          roleName,
          page,
          size,
        },
      },
    );

    return response.data;
  },
  
  async getAllRoles() {
    const response = await axios.get<Role[]>("/api/v1/roles");
    return response.data;
  },

  async getRoleById(id: number) {
    const response = await axios.get<RoleDetailed>(
      "/api/v1/roles/" + id,
    );
    return response.data;
  },

  // -> POST ENDPOINTS
  async createRole(request: RoleCreateRequest) {
    const response = await axios.post<Role>(
      "/api/v1/roles",
      request,
    );
    return response.data;
  },

  // -> PATCH ENDPOINTS
  async updateRoleById(id: number, request: RoleUpdateRequest) {
    const response = await axios.patch<Role>(
      "/api/v1/roles/" + id,
      request,
    );
    return response.data;
  },

  // -> PUT ENDPOINTS
  async setRolePermissions(id: number, request: RolePermissionsRequest) {
    const response = await axios.put<RoleDetailed>(
      "/api/v1/roles/" + id + "/permissions",
      request,
    );
    return response.data;
  },

  // -> DELETE ENDPOINTS
  async deleteRoleById(id: number) {
    await axios.delete("/api/v1/roles/" + id);
  },
};
