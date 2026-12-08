import axios from "axios";
import type { User } from "../../types/User";
import type { UserRoleAssignmentRequest } from "../types/UserRole";


export const UserRoleService = {
  async assignRolesById(id: number, request: UserRoleAssignmentRequest) {
    const response = await axios.put<User>(
      "/api/v1/users/" + id + "/roles",
      request,
    );
    return response.data;
  },
};
