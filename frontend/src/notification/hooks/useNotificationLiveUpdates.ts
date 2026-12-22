import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { NotificationService } from "../services/NotificationService";

export function useNotificationLiveUpdates() {
  const queryClient = useQueryClient();
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    return NotificationService.subscribeToLiveUpdates(
      () => {
        void queryClient.invalidateQueries({
          queryKey: ["notifications"],
        });
      },
      setConnectionError,
    );
  }, [queryClient]);

  return { connectionError };
}
