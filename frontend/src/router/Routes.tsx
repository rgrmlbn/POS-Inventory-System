import { Routes, Route } from "react-router-dom";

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
import { ThemeToggle } from "../shared/theme/button/ThemeToggle";
import { DashboardPage } from "../products/dashboard/pages/DashboardPage";
import { LoginPage } from "../user/auth/pages/LoginPage";
import { RequireAuth } from "../user/auth/components/RequireAuth";
import { RequireGuest } from "../user/auth/components/RequireGuest";
import { UserPage } from "../user/user/admin/pages/UserPage";
import { UserDetailPage } from "../user/user/admin/pages/UserDetailPage";
import { ProfilePage } from "../user/user/profile/pages/ProfilePage";
import { RolesPage } from "../user/role/pages/RolesPage";
import { RoleDetailPage } from "../user/role/pages/RoleDetailPage";
import { PermissionsPage } from "../user/permission/pages/PermissionsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RequireGuest />}>
        <Route
          path="/"
          element={
            <>
              <div className="fixed right-3 top-3 z-50 sm:right-4 sm:top-4">
                <ThemeToggle />
              </div>
              <LoginPage />
            </>
          }
        />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/users" element={<UserPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/roles" element={<RolesPage />} />
          <Route path="/roles/:id" element={<RoleDetailPage />} />
          <Route path="/permissions" element={<PermissionsPage />} />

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

      <Route
        path="*"
        element={
          <>
            <div className="fixed right-3 top-3 z-50 sm:right-4 sm:top-4">
              <ThemeToggle />
            </div>
            <p>Page not found.</p>
          </>
        }
      />
    </Routes>
  );
}
