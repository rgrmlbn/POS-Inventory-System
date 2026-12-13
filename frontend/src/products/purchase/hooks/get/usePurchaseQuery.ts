import { useQuery } from "@tanstack/react-query";
import { PurchaseService } from "../../services/PurchaseService";

export function usePurchaseQuery(id: number) {
  const query = useQuery({
    queryKey: ["purchase", id],
    queryFn: () => PurchaseService.getPurchaseById(id),
    gcTime: 0,
  });

  return {
    purchase: query.data,
    loading: query.isLoading,
    error: query.error,
  };
}
