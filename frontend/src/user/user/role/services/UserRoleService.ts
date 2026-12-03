import axios from "axios";
import type { User } from "../../types/User";
import type { UserRoleAssignmentRequest } from "../types/UserRole";

const BASE_URL = import.meta.env.VITE_API_URL;

export const UserRoleService = {
  async assignRolesById(id: number, request: UserRoleAssignmentRequest) {
    const response = await axios.put<User>(
      BASE_URL + "/api/v1/users/" + id + "/roles",
      request,
    );
    return response.data;
  },
};
