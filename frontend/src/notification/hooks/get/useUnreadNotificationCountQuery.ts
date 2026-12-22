import { useQuery } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";

export function useUnreadNotificationCountQuery() {
  const query = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => NotificationService.getMyUnreadNotificationCount(),
  });

  return {
    unreadCount: query.data ?? 0,
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
