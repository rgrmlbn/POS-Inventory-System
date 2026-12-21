import { useMutation } from "@tanstack/react-query";
import { ReportService } from "../../services/ReportService";
import type { ReportCreateRequest } from "../../types/Report";

function generateReport(request: ReportCreateRequest) {
  switch (request.reportType) {
    case "sales-summary":
      return ReportService.generateSalesSummaryReport(request);
    case "sales-by-product":
      return ReportService.generateSalesByProductReport(request);
    case "inventory-reorder":
      return ReportService.generateInventoryReport();
    case "purchases-by-supplier":
      return ReportService.generatePurchasesBySupplierReport(request);
  }
}

export function useGenerateReportMutation() {
  const mutation = useMutation({
    mutationFn: (request: ReportCreateRequest) => generateReport(request),
  });

  return {
    generateReport: mutation.mutate,
    generating: mutation.isPending,
    error: mutation.error,
  };
}
