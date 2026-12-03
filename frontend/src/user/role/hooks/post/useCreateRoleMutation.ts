import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";
import type { RoleCreateRequest } from "../../types/Role";

export function useCreateRoleMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: RoleCreateRequest) =>
      RoleService.createRole(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["roles"] }),
  });

  return {
    createRole: mutation.mutate,
    creating: mutation.isPending,
    error: mutation.error,
  };
}
