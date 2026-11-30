import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserAdminService } from "../../services/UserAdminService";

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => UserAdminService.deleteUserById(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: ["user", id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  return {
    deleteUser: mutation.mutate,
    deleting: mutation.isPending,
    error: mutation.error,
  };
}
