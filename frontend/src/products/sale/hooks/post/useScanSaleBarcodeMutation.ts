import { useMutation } from "@tanstack/react-query";
import { SaleScannerService } from "../../services/SaleScannerService";

export function useScanSaleBarcodeMutation() {
  const mutation = useMutation({
    mutationFn: (barcode: string) => SaleScannerService.sendBarcode(barcode),
  });

  return {
    scanBarcode: mutation.mutateAsync,
    scanning: mutation.isPending,
    error: mutation.error,
  };
}
