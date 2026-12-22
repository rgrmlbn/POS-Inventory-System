import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { SaleService } from "../services/SaleService";
import type { SaleScanMessage } from "../types/Sale";

const POLL_INTERVAL_MS = 1000;

export function useSaleScanPolling(
  sessionId: string | null,
  onMessage: (message: SaleScanMessage) => void,
) {
  const onMessageRef = useRef(onMessage);
  const [pollingState, setPollingState] = useState<{
    sessionId: string | null;
    error: string | null;
  }>({ sessionId: null, error: null });

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    const activeSessionId = sessionId;
    let active = true;
    let cursor = 0;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      try {
        const response = await SaleService.getScanEvents(activeSessionId, cursor);
        if (!active) return;

        setPollingState({ sessionId: activeSessionId, error: null });
        for (const event of response.events) {
          onMessageRef.current(event.message);
        }
        cursor = response.cursor;

        if (!response.active) {
          onMessageRef.current({
            status: "SESSION_CLOSED",
            barcode: "",
            product: null,
            message: "The sale scan session ended or expired.",
          });
          return;
        }
      } catch (requestError: unknown) {
        if (!active) return;
        setPollingState({
          sessionId: activeSessionId,
          error: axios.isAxiosError(requestError)
            ? (requestError.response?.data?.message ??
                "Could not check for phone scans. Retrying...")
            : "Could not check for phone scans. Retrying...",
        });
      }

      if (active) {
        timeoutId = setTimeout(() => void poll(), POLL_INTERVAL_MS);
      }
    }

    void poll();

    return () => {
      active = false;
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [sessionId]);

  return {
    error: pollingState.sessionId === sessionId ? pollingState.error : null,
  };
}
