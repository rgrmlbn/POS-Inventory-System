import { InventoryService } from "../../services/InventoryService";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useInventoriesPageQuery(
  productName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["inventories", productName, page, size],
    queryFn: () =>
      InventoryService.getAllInventoriesByProductName(productName, page, size),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    inventories: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData, // add this
    error: query.error,
  };
}
