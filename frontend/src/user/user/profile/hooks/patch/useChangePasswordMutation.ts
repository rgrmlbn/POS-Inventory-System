import { useMutation } from "@tanstack/react-query";
import { UserProfileService } from "../../services/UserProfileService";
import type { ChangePasswordRequest } from "../../types/Profile";

export function useChangePasswordMutation() {
  const mutation = useMutation({
    mutationFn: (request: ChangePasswordRequest) =>
      UserProfileService.changeMyPassword(request),
  });

  return {
    changePassword: mutation.mutate,
    changingPassword: mutation.isPending,
    error: mutation.error,
  };
}
