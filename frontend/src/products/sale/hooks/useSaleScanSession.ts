import { useCallback, useEffect, useRef, useState } from "react";
import type { Client } from "@stomp/stompjs";
import { WebSocketService } from "../../../shared/services/WebSocketService";
import type { SaleScanMessage } from "../types/Sale";

export function useSaleScanSession(
  sessionId: string | null,
  onMessage: (message: SaleScanMessage) => void,
) {
  const clientRef = useRef<Client | null>(null);
  const onMessageRef = useRef(onMessage);
  const [connectionState, setConnectionState] = useState({
    sessionId: null as string | null,
    connected: false,
    error: null as string | null,
  });

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!sessionId) return;

    const client = WebSocketService.createClient();
    clientRef.current = client;

    client.onConnect = () => {
      client.subscribe(`/user/queue/sale-scan/${sessionId}`, (frame) => {
        try {
          const message = JSON.parse(frame.body) as SaleScanMessage;
          onMessageRef.current(message);
          if (message.status === "SESSION_CLOSED") {
            setConnectionState({
              sessionId,
              connected: false,
              error: message.message,
            });
            void client.deactivate();
          }
        } catch {
          setConnectionState({
            sessionId,
            connected: true,
            error: "The server sent an invalid scan response.",
          });
        }
      });
      setConnectionState({ sessionId, connected: true, error: null });
    };
    client.onDisconnect = () =>
      setConnectionState({ sessionId, connected: false, error: null });
    client.onWebSocketClose = () =>
      setConnectionState({ sessionId, connected: false, error: null });
    client.onStompError = (frame) => {
      setConnectionState({
        sessionId,
        connected: false,
        error: frame.headers.message ?? "Could not connect to the scan session.",
      });
    };
    client.onWebSocketError = () => {
      setConnectionState({
        sessionId,
        connected: false,
        error: "Could not connect to the scan session.",
      });
    };

    void client.activate();

    return () => {
      clientRef.current = null;
      void client.deactivate();
    };
  }, [sessionId]);

  const sendBarcode = useCallback(
    (barcode: string) => {
      const client = clientRef.current;
      if (!client?.connected || !sessionId) {
        return false;
      }

      client.publish({
        destination: `/app/sale-scan/${sessionId}/barcode`,
        body: JSON.stringify({ barcode }),
      });
      return true;
    },
    [sessionId],
  );

  const isCurrentSession = Boolean(
    sessionId && connectionState.sessionId === sessionId,
  );

  return {
    connected: isCurrentSession && connectionState.connected,
    connectionError: isCurrentSession ? connectionState.error : null,
    sendBarcode,
  };
}
