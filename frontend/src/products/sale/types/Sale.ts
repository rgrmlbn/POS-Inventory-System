import type { Product } from "../../product/types/Product";

export interface SaleItem {
  productId: number;
  productName: string;
  saleQuantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Sale {
  id: number;
  receiptNumber: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  paymentMethod:  "CASH" | "CARD" | "EWALLET";
  status: "COMPLETED" | "VOIDED";
}

export interface SaleDetailed extends Sale {
  amountPaid: number;
  changeAmount: number;
  createdAt: string;
  items: SaleItem[];
}

export interface SalePage {
  content: Sale[];
  totalPages: number;
}

export interface SaleItemCreateRequest {
  productId: number;
  quantity: number;
}

export interface SaleItemFormValues {
  productId: number;
  quantity: number;
}

export interface SaleFormValues {
  items: SaleItemFormValues[];
  discount?: number;
  paymentMethod: "CASH" | "CARD" | "EWALLET";
  amountPaid: number;
}

export interface SaleCreateRequest {
  items: SaleItemCreateRequest[];
  discount?: number;
  paymentMethod: "CASH" | "CARD" | "EWALLET";
  amountPaid: number;
}
export interface SaleScanSession {
  sessionId: string;
  expiresAt: string;
}

export interface SaleScanMessage {
  status:
    | "PRODUCT_SCANNED"
    | "PRODUCT_NOT_FOUND"
    | "OUT_OF_STOCK"
    | "ERROR"
    | "SESSION_CLOSED";
  barcode: string;
  product: Product | null;
  message: string;
}

export interface SaleScanEvent {
  id: number;
  message: SaleScanMessage;
}

export interface SaleScanEventsResponse {
  active: boolean;
  cursor: number;
  events: SaleScanEvent[];
}
