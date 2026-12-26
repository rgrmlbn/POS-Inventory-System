import axios from "axios";
import type {
  GeneratedSaleReceipt,
  Sale,
  SaleCreateRequest,
  SaleDetailed,
  SalePage,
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

  async generateReceipt(
    id: number,
    receiptNumber: string,
  ): Promise<GeneratedSaleReceipt> {
    const response = await axios.get<Blob>(`/api/v1/sales/${id}/receipt`, {
      responseType: "blob",
    });

    return {
      file: response.data,
      filename: `receipt-${receiptNumber}.pdf`,
    };
  },

  // -> POST ENDPOINTS
  async createSale(request: SaleCreateRequest) {
    const response = await axios.post<Sale>(
      "/api/v1/sales/create",
      request,
    );
    return response.data;
  },
};
