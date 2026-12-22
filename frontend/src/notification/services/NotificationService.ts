import axios from "axios";
import { Client } from "@stomp/stompjs";
import { AuthService } from "../../user/auth/services/AuthService";
import type { Notification } from "../types/Notification";

// Matches USER_NOTIFICATIONS_DESTINATION in NotificationWebSocketConfig.
const NOTIFICATIONS_DESTINATION = "/user/queue/notifications";

export const NotificationService = {
  async getWebSocketUrl() {
    const response = await axios.get<{ url: string }>(
      "/api/v1/notifications/websocket-config",
    );

    return response.data.url;
  },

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

  // -> LIVE UPDATES
  subscribeToLiveUpdates(
    onNotificationUpdate: () => void,
    onConnectionErrorChange: (hasError: boolean) => void,
  ) {
    const accessToken = AuthService.getAccessToken();
    if (!accessToken) {
      return () => {};
    }

    let client: Client | undefined;
    let cancelled = false;

    void NotificationService.getWebSocketUrl()
      .then((brokerURL) => {
        if (cancelled) {
          return;
        }

        client = new Client({
          brokerURL,
          connectHeaders: {
            Authorization: `Bearer ${accessToken}`,
          },
          reconnectDelay: 5000,
          onConnect: () => {
            onConnectionErrorChange(false);
            client?.subscribe(NOTIFICATIONS_DESTINATION, onNotificationUpdate);
          },
          onStompError: () => onConnectionErrorChange(true),
          onWebSocketClose: () => onConnectionErrorChange(true),
          onWebSocketError: () => onConnectionErrorChange(true),
        });

        client.activate();
      })
      .catch(() => {
        if (!cancelled) {
          onConnectionErrorChange(true);
        }
      });

    return () => {
      cancelled = true;
      if (client) {
        void client.deactivate();
      }
    };
  },
};
