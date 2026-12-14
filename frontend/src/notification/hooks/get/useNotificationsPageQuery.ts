import { useQuery } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";

export function useNotificationsPageQuery(page: number, size: number) {
  const query = useQuery({
    queryKey: ["notifications", page, size],
    queryFn: () => NotificationService.getMyNotifications(page, size),
  });

  return {
    notifications: query.data?.content ?? [],
    loading: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
