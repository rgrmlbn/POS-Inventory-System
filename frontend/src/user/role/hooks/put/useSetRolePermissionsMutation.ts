import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";
import type { RolePermissionsRequest } from "../../types/Role";

interface SetRolePermissionsVariables {
  id: number;
  request: RolePermissionsRequest;
}

export function useSetRolePermissionsMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, request }: SetRolePermissionsVariables) =>
      RoleService.setRolePermissions(id, request),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["myPermissions"] });
    },
  });

  return {
    setRolePermissions: mutation.mutate,
    updating: mutation.isPending,
    error: mutation.error,
  };
}
