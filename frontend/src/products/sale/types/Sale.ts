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

export interface GeneratedSaleReceipt {
  file: Blob;
  filename: string;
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
