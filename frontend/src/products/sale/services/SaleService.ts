import axios from "axios";
import type {
  Sale,
  SaleCreateRequest,
  SaleDetailed,
  SalePage,
  SaleScanSession,
} from "../types/Sale";

export const SaleService = {
  // -> GET ENDPOINTS
  async getAllSalesByProductName(
    productName: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<SalePage>(
      "/api/v1/sales/productName",
      {
        params: {
          productName,
          page,
          size,
        },
      },
    );

    return response.data;
  },

  async getAllSales() {
    const response = await axios.get<Sale[]>("/api/v1/sales");

    return response.data;
  },

  async getSaleById(id: number) {
    const response = await axios.get<SaleDetailed>("/api/v1/sales/" + id);

    return response.data;
  },

  // -> POST ENDPOINTS
  async createSale(request: SaleCreateRequest) {
    const response = await axios.post<Sale>(
      "/api/v1/sales/create",
      request,
    );
    return response.data;
  },

  async createScanSession() {
    const response = await axios.post<SaleScanSession>(
      "/api/v1/sales/scan-sessions",
    );

    return response.data;
  },

  async closeScanSession(sessionId: string) {
    await axios.delete(`/api/v1/sales/scan-sessions/${sessionId}`);
  },
};
