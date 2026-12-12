import { useQuery } from "@tanstack/react-query";
import { CategoryService } from "../../services/CategoryService";

export function useCategoriesQuery() {
  const query = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => CategoryService.getAllCategories(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    categories: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
