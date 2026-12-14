import axios from "axios";
import type { NotificationPage } from "../types/Notification";

export const NotificationService = {
  async getMyNotifications(page: number = 0, size: number = 10) {
    const response = await axios.get<NotificationPage>(
      "/api/v1/notifications",
      {
        params: { page, size },
      },
    );

    return response.data;
  },

  async getMyUnreadNotificationCount() {
    const response = await axios.get<number>(
      "/api/v1/notifications/unread-count",
    );

    return response.data;
  },

  async markNotificationAsRead(id: number) {
    await axios.patch(`/api/v1/notifications/${id}/read`);
  },

  async markAllNotificationsAsRead() {
    await axios.patch("/api/v1/notifications/read-all");
  },
};
