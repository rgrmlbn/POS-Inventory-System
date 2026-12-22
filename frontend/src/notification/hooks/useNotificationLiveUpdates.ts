import { Client } from "@stomp/stompjs";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AuthService } from "../../user/auth/services/AuthService";

export function useNotificationLiveUpdates() {
  const queryClient = useQueryClient();
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    const accessToken = AuthService.getAccessToken();
    if (!accessToken) {
      return;
    }

    const brokerProtocol =
      window.location.protocol === "https:" ? "wss:" : "ws:";
    const client = new Client({
      brokerURL: `${brokerProtocol}//${window.location.host}/ws`,
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        setConnectionError(false);
        client.subscribe("/user/queue/notifications", () => {
          void queryClient.invalidateQueries({
            queryKey: ["notifications"],
          });
        });
      },
      onStompError: () => setConnectionError(true),
      onWebSocketClose: () => setConnectionError(true),
      onWebSocketError: () => setConnectionError(true),
    });

    client.activate();

    return () => {
      void client.deactivate();
    };
  }, [queryClient]);

  return { connectionError };
}
