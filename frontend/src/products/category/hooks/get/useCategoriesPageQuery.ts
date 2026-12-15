import { CategoryService } from "../../services/CategoryService";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useCategoriesPageQuery(
  categoryName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["categories", categoryName, page, size],
    queryFn: () =>
      CategoryService.getAllCategoriesByCategoryName(categoryName, page, size),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    categories: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData, // add this
    error: query.error,
  };
}
