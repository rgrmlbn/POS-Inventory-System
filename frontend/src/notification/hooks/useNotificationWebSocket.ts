import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import { AuthService } from "../../user/auth/services/AuthService";

const NOTIFICATION_DESTINATION = "/user/queue/notifications";

function getWebSocketUrl() {
  const apiUrl = import.meta.env.VITE_API_URL;
  const apiOrigin = apiUrl
    ? new URL(apiUrl, window.location.origin).origin
    : window.location.origin;
  const url = new URL("/ws", apiOrigin);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

  return url.toString();
}

export function useNotificationWebSocket() {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);
  const accessToken = AuthService.getAccessToken();

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const client = new Client({
      brokerURL: getWebSocketUrl(),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      beforeConnect: (activeClient) => {
        const latestAccessToken = AuthService.getAccessToken();
        if (latestAccessToken) {
          activeClient.connectHeaders = {
            Authorization: `Bearer ${latestAccessToken}`,
          };
        }
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });

    client.onConnect = () => {
      setConnected(true);
      client.subscribe(NOTIFICATION_DESTINATION, () => {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };

    client.activate();

    return () => {
      setConnected(false);
      void client.deactivate();
    };
  }, [accessToken, queryClient]);

  return { connected };
}
