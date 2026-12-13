export type Dashboard = {
  productCount: number;
  inventoryProductQuantity: number;
  outOfStockProductCount: number;
  inventoryValue: number;
  purchaseTotalCost: number;
  saleTotalAmount: number;
  belowReorderLevelProductCount: number;
  grossProfit: number;
  productCountsByCategory: Record<string, number>;
};