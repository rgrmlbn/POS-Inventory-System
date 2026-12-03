import axios from "axios";
import type { User, UserPage, UserUpdateRequest } from "../../types/User";

const BASE_URL = import.meta.env.VITE_API_URL;

export const UserAdminService = {
  // -> GET ENDPOINTS
  async getAllUsersByName(
    name: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<UserPage>(
      BASE_URL + "/api/v1/users/name",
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
        BASE_URL + "/api/v1/users"
    );

    return response.data;
  },

  async getUserById(id: number) {
    const response = await axios.get<User>(
      BASE_URL + "/api/v1/users/" + id,
    );

    return response.data;
  },

  // -> PATCH ENDPOINTS
  async updateUserById(id: number, request: UserUpdateRequest) {
    const response = await axios.patch<User>(
      BASE_URL + "/api/v1/users/" + id + "/update",
      request,
    );
    return response.data;
  },

  // -> DELETE ENDPOINTS
  async deleteUserById(id: number) {
    await axios.delete(BASE_URL + "/api/v1/users/" + id);
  },
};
