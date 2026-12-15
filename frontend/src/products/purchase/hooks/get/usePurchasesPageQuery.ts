import { PurchaseService } from "../../services/PurchaseService";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function usePurchasesPageQuery(
  productName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["purchases", productName, page, size],
    queryFn: () =>
      PurchaseService.getAllPurchasesByProductName(productName, page, size),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    purchases: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData, // add this
    error: query.error,
  };
}
