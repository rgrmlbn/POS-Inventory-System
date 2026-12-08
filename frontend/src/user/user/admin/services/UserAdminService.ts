import axios from "axios";
import type { User, UserPage, UserUpdateRequest } from "../../types/User";

export const UserAdminService = {
  // -> GET ENDPOINTS
  async getAllUsersByName(
    name: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<UserPage>(
      "/api/v1/users/name",
      {
        params: {
          name,
          page,
          size,
        },
      },
    );

    return response.data;
  },

  async getAllUsers() {
    const response = await axios.get<User[]>(
        "/api/v1/users"
    );

    return response.data;
  },

  async getUserById(id: number) {
    const response = await axios.get<User>(
      "/api/v1/users/" + id,
    );

    return response.data;
  },

  // -> PATCH ENDPOINTS
  async updateUserById(id: number, request: UserUpdateRequest) {
    const response = await axios.patch<User>(
      "/api/v1/users/" + id + "/update",
      request,
    );
    return response.data;
  },

  // -> DELETE ENDPOINTS
  async deleteUserById(id: number) {
    await axios.delete("/api/v1/users/" + id);
  },
};
