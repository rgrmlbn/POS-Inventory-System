import axios from "axios";
import { Client } from "@stomp/stompjs";
import { AuthService } from "../../user/auth/services/AuthService";
import type { Notification } from "../types/Notification";

// Matches USER_NOTIFICATIONS_DESTINATION in NotificationWebSocketConfig.
const NOTIFICATIONS_DESTINATION = "/user/queue/notifications";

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

  // -> LIVE UPDATES
  subscribeToLiveUpdates(
    onNotificationUpdate: () => void,
    onConnectionErrorChange: (hasError: boolean) => void,
  ) {
    const accessToken = AuthService.getAccessToken();
    if (!accessToken) {
      return () => {};
    }

    const brokerProtocol =
      window.location.protocol === "https:" ? "wss:" : "ws:";
    const client = new Client({
      // Use the Railway endpoint directly in production to avoid relying on
      // an external rewrite to preserve the WebSocket upgrade request.
      brokerURL:
        import.meta.env.VITE_WS_URL ||
        `${brokerProtocol}//${window.location.host}/ws`,
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        onConnectionErrorChange(false);
        client.subscribe(NOTIFICATIONS_DESTINATION, onNotificationUpdate);
      },
      onStompError: () => onConnectionErrorChange(true),
      onWebSocketClose: () => onConnectionErrorChange(true),
      onWebSocketError: () => onConnectionErrorChange(true),
    });

    client.activate();

    return () => {
      void client.deactivate();
    };
  },
};
