import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserProfileService } from "../../services/UserProfileService";
import type { UserUpdateRequest } from "../../../types/User";

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: UserUpdateRequest) =>
      UserProfileService.updateMe(request),
    onSuccess: (profile) => {
      queryClient.setQueryData(["profile"], profile);
      queryClient.invalidateQueries({ queryKey: ["user", profile.id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  return {
    updateProfile: mutation.mutate,
    updating: mutation.isPending,
    error: mutation.error,
  };
}
