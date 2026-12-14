import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserProfileService } from "../../services/UserProfileService";
import type { ChangePasswordRequest } from "../../types/Profile";

export function useChangePasswordMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: ChangePasswordRequest) =>
      UserProfileService.changeMyPassword(request),
    onSuccess: () => {
      queryClient.clear();
    },
  });

  return {
    changePassword: mutation.mutate,
    changingPassword: mutation.isPending,
    error: mutation.error,
  };
}
