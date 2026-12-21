import { Client } from "@stomp/stompjs";
import { AuthService } from "../../user/auth/services/AuthService";

function getWebSocketUrl() {
  if (window.location.hostname.endsWith(".vercel.app")) {
    return "wss://pos-inventory-system-production-b0b4d8ac.up.railway.app/ws";
  }

  const url = new URL("/ws", window.location.origin);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

  return url.toString();
}

export const WebSocketService = {
  createClient() {
    const accessToken = AuthService.getAccessToken();

    return new Client({
      brokerURL: getWebSocketUrl(),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      connectHeaders: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : {},
      beforeConnect: (client) => {
        const latestAccessToken = AuthService.getAccessToken();
        client.connectHeaders = latestAccessToken
          ? { Authorization: `Bearer ${latestAccessToken}` }
          : {};
      },
    });
  },
};
