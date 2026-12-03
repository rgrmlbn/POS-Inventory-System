import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserAdminService } from "../../services/UserAdminService";
import type { UserUpdateRequest } from "../../../types/User";

interface UserUpdateRequestVariables {
  id: number;
  request: UserUpdateRequest;
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, request }: UserUpdateRequestVariables) =>
      UserAdminService.updateUserById(id, request),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["user", id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  return {
    updateUser: mutation.mutate,
    updating: mutation.isPending,
    error: mutation.error,
  };
}
