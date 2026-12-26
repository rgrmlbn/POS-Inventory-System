import { useMutation } from "@tanstack/react-query";
import { SaleService } from "../../services/SaleService";

interface GenerateSaleReceiptRequest {
  id: number;
  receiptNumber: string;
}

export function useGenerateSaleReceiptMutation() {
  const mutation = useMutation({
    mutationFn: ({ id, receiptNumber }: GenerateSaleReceiptRequest) =>
      SaleService.generateReceipt(id, receiptNumber),
  });

  return {
    generateReceipt: mutation.mutate,
    generating: mutation.isPending,
    error: mutation.error,
  };
}
