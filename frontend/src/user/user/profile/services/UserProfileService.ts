import axios from "axios";
import type { User, UserUpdateRequest } from "../../types/User";
import type { ChangePasswordRequest } from "../types/Profile";

export const UserProfileService = {
  async getMe() {
    const response = await axios.get<User>("/api/v1/users/me");
    return response.data;
  },

  async updateMe(request: UserUpdateRequest) {
    const response = await axios.patch<User>(
      "/api/v1/users/me",
      request,
    );
    return response.data;
  },

  async changeMyPassword(request: ChangePasswordRequest) {
    await axios.patch(
      "/api/v1/users/me/change-password",
      request,
    );
  },

  async deleteMyAccount(id: number) {
    await axios.delete("/api/v1/users/me/" + id);
  },
};