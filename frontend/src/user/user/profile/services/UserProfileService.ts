import axios from "axios";
import type { User, UserUpdateRequest } from "../../types/User";
import type { ChangePasswordRequest } from "../types/Profile";

const BASE_URL = import.meta.env.VITE_API_URL;

export const UserProfileService = {
  async getMe() {
    const response = await axios.get<User>(BASE_URL + "/api/v1/users/me");
    return response.data;
  },

  async updateMe(request: UserUpdateRequest) {
    const response = await axios.patch<User>(
      BASE_URL + "/api/v1/users/me",
      request,
    );
    return response.data;
  },

  async changeMyPassword(request: ChangePasswordRequest) {
    await axios.patch(
      BASE_URL + "/api/v1/users/me/change-password",
      request,
    );
  },

  async deleteMyAccount(id: number) {
    await axios.delete(BASE_URL + "/api/v1/users/me/" + id);
  },
};