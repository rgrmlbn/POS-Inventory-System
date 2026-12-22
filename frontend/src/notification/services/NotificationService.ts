import axios from "axios";
import type { Notification } from "../types/Notification";

export const NotificationService = {
  async getMyNotifications() {
    const response = await axios.get<Notification[]>(
      "/api/v1/notifications"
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
    await axios.patch("/api/v1/notifications/" + id + "/read");
  },

  async markAllNotificationsAsRead() {
    await axios.patch("/api/v1/notifications/read-all");
  },
};
