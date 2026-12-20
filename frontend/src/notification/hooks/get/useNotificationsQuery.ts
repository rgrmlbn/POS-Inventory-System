import { useQuery } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";

export function useNotificationsQuery() {
  const query = useQuery({
    queryKey: ["notifications", "all"],
    queryFn: () => NotificationService.getMyNotifications(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    notifications: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
