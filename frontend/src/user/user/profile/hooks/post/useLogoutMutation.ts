import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthService } from "../../../../auth/services/AuthService";

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      AuthService.clearTokens();
      queryClient.clear();
    },
  });

  return {
    logout: mutation.mutate,
    loggingOut: mutation.isPending,
  };
}
