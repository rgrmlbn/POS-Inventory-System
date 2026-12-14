import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";

export function useMarkAllNotificationsAsReadMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => NotificationService.markAllNotificationsAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return {
    markAllNotificationsAsRead: mutation.mutate,
    markingAll: mutation.isPending,
    error: mutation.error,
  };
}
