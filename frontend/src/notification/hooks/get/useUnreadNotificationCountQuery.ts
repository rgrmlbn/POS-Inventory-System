import { useQuery } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";

export function useUnreadNotificationCountQuery() {
  const query = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => NotificationService.getMyUnreadNotificationCount(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    unreadCount: query.data ?? 0,
    loading: query.isLoading,
    error: query.error,
  };
}
