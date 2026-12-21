import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AuthService } from "../../user/auth/services/AuthService";
import { WebSocketService } from "../../shared/services/WebSocketService";

export function useNotificationWebSocket() {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);
  const accessToken = AuthService.getAccessToken();

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const client = WebSocketService.createClient();
    client.onDisconnect = () => setConnected(false);
    client.onWebSocketClose = () => setConnected(false);
    client.onStompError = () => setConnected(false);

    client.onConnect = () => {
      setConnected(true);
      client.subscribe("/user/queue/notifications", () => {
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
