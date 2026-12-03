import axios from "axios";
import type {
  Role,
  RoleCreateRequest,
  RolePermissionsRequest,
  RoleUpdateRequest,
} from "../types/Role";

const BASE_URL = import.meta.env.VITE_API_URL;

export const RoleService = {
  async getAllRoles() {
    const response = await axios.get<Role[]>(BASE_URL + "/api/v1/roles");
    return response.data;
  },

  async getRoleById(id: number) {
    const response = await axios.get<Role>(BASE_URL + "/api/v1/roles/" + id);
    return response.data;
  },

  async createRole(request: RoleCreateRequest) {
    const response = await axios.post<Role>(
      BASE_URL + "/api/v1/roles",
      request,
    );
    return response.data;
  },

  async updateRoleById(id: number, request: RoleUpdateRequest) {
    const response = await axios.patch<Role>(
      BASE_URL + "/api/v1/roles/" + id,
      request,
    );
    return response.data;
  },

  async setRolePermissions(id: number, request: RolePermissionsRequest) {
    const response = await axios.put<Role>(
      BASE_URL + "/api/v1/roles/" + id + "/permissions",
      request,
    );
    return response.data;
  },

  async deleteRoleById(id: number) {
    await axios.delete(BASE_URL + "/api/v1/roles/" + id);
  },
};
