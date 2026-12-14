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
    gcTime: 0,
  });

  return {
    categories: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData, // add this
    error: query.error,
  };
}
