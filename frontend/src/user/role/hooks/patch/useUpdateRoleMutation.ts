import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";
import type { RoleUpdateRequest } from "../../types/Role";

interface UpdateRoleVariables {
  id: number;
  request: RoleUpdateRequest;
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, request }: UpdateRoleVariables) =>
      RoleService.updateRoleById(id, request),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });

  return {
    updateRole: mutation.mutate,
    updating: mutation.isPending,
    error: mutation.error,
  };
}
