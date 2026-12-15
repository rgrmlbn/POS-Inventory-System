import { ProductService } from "../../services/ProductService";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useProductsPageQuery(
  productName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["products", productName, page, size],
    queryFn: () =>
      ProductService.getAllProductsByProductName(productName, page, size),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    products: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData,
    error: query.error,
  };
}
