import axios from "axios";
import type {
  GeneratedReport,
  ReportDateRangeRequest,
} from "../types/Report";

async function getReport(
  endpoint: string,
  filename: string,
  request?: ReportDateRangeRequest,
): Promise<GeneratedReport> {
  const response = await axios.get<Blob>(endpoint, {
    params: request,
    responseType: "blob",
  });

  return {
    file: response.data,
    filename,
  };
}

export const ReportService = {
  // -> GET ENDPOINTS
  async generateSalesSummaryReport(request: ReportDateRangeRequest) {
    return getReport(
      "/api/v1/reports/sales-summary",
      `sales-summary-${request.startDate}-to-${request.endDate}.pdf`,
      request,
    );
  },

  async generateSalesByProductReport(request: ReportDateRangeRequest) {
    return getReport(
      "/api/v1/reports/sales-by-product",
      `sales-by-product-${request.startDate}-to-${request.endDate}.pdf`,
      request,
    );
  },

  async generateInventoryReport() {
    return getReport("/api/v1/reports/inventory-reorder", "inventory-reorder.pdf");
  },

  async generatePurchasesBySupplierReport(request: ReportDateRangeRequest) {
    return getReport(
      "/api/v1/reports/purchases-by-supplier",
      `purchases-by-supplier-${request.startDate}-to-${request.endDate}.pdf`,
      request,
    );
  },
};
