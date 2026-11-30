import { Navigate, Routes, Route } from "react-router-dom";

import { ProductPage } from "../products/product/pages/ProductPage";
import { ProductDetailPage } from "../products/product/pages/ProductDetailPage";
import { CategoryPage } from "../products/category/pages/CategoryPage";
import { InventoryPage } from "../products/inventory/pages/InventoryPage";
import { InventoryDetailPage } from "../products/inventory/pages/InventoryDetailPage";
import { SalePage } from "../products/sale/pages/SalePage";
import { SaleDetailPage } from "../products/sale/pages/SaleDetailPage";
import { PurchasePage } from "../products/purchase/pages/PurchasePage";
import { PurchaseDetailPage } from "../products/purchase/pages/PurchaseDetailPage";
import { Layout } from "../shared/components/Layout";
import { DashboardPage } from "../products/dashboard/pages/DashboardPage";
import { LoginPage } from "../user/auth/pages/LoginPage";
import { RequireAuth } from "../user/auth/components/RequireAuth";
import { UserAdminPage } from "../user/user/pages/UserAdminPage";
import { UserDetailPage } from "../user/user/pages/UserDetailPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/users" element={<UserAdminPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />

          <Route path="/products" element={<ProductPage />} />

          <Route path="/products/:id" element={<ProductDetailPage />} />

          <Route path="/categories" element={<CategoryPage />} />

          <Route path="/inventories" element={<InventoryPage />} />
          <Route path="/inventories/:id" element={<InventoryDetailPage />} />

          <Route path="/sales" element={<SalePage />} />
          <Route path="/sales/:id" element={<SaleDetailPage />} />

          <Route path="/purchases" element={<PurchasePage />} />
          <Route path="/purchases/:id" element={<PurchaseDetailPage />} />
        </Route>
      </Route>

      <Route path="*" element={<p>Page not found.</p>} />
    </Routes>
  );
}
