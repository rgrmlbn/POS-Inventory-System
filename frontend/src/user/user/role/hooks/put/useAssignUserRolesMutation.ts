import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserRoleService } from "../../services/UserRoleService";
import type { UserRoleAssignmentRequest } from "../../types/UserRole";

interface AssignUserRolesVariables {
  id: number;
  request: UserRoleAssignmentRequest;
}

export function useAssignUserRolesMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, request }: AssignUserRolesVariables) =>
      UserRoleService.assignRolesById(id, request),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["user", id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["myPermissions"] });
    },
  });

  return {
    assignRoles: mutation.mutate,
    assigning: mutation.isPending,
    error: mutation.error,
  };
}
