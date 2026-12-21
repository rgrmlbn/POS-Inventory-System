import { useMutation } from "@tanstack/react-query";
import { SaleService } from "../../services/SaleService";

export function useCreateSaleScanSessionMutation() {
  const mutation = useMutation({
    mutationFn: () => SaleService.createScanSession(),
  });

  return {
    createScanSession: mutation.mutate,
    creatingScanSession: mutation.isPending,
  };
}
