import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";

export function useDeleteRoleMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => RoleService.deleteRoleById(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["myPermissions"] });
    },
  });

  return {
    deleteRole: mutation.mutate,
    deleting: mutation.isPending,
    error: mutation.error,
  };
}
