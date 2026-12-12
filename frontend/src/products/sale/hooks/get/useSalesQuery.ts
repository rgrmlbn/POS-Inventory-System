import { SaleService } from "../../services/SaleService";

import { useQuery } from "@tanstack/react-query";

export function useSalesQuery() {
  const query = useQuery({
    queryKey: ["sales", "all"],
    queryFn: () => SaleService.getAllSales(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    sales: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
