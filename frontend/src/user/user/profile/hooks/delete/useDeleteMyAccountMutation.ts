import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserProfileService } from "../../services/UserProfileService";

export function useDeleteMyAccountMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => UserProfileService.deleteMyAccount(id),
    onSuccess: () => {
      queryClient.clear();
    },
  });

  return {
    deleteMyAccount: mutation.mutate,
    deleting: mutation.isPending,
    error: mutation.error,
  };
}
