import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";

export function useMarkNotificationAsReadMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => NotificationService.markNotificationAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return {
    markNotificationAsRead: mutation.mutate,
    marking: mutation.isPending,
    error: mutation.error,
  };
}
