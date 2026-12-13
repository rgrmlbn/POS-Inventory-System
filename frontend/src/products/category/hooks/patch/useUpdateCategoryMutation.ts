import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CategoryService } from "../../services/CategoryService";
import type { CategoryUpdateRequest } from "../../types/Category";

interface CategoryUpdateRequestVariables {
  id: number
  request: CategoryUpdateRequest
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, request }: CategoryUpdateRequestVariables) =>
      CategoryService.updateCategoryById(id, request),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["category", id] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "all"] });
    },
  });

  return {
    updateCategory: mutation.mutate,
    updating: mutation.isPending,
    error: mutation.error,
  };
}
