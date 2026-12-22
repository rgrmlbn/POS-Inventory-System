import { useState } from "react";
import { FiCheck, FiPlus } from "react-icons/fi";
import { useProductsPageQuery } from "../hooks/get/useProductsPageQuery";
import { ProductList } from "../components/ProductList";
import { ProductSearchForm } from "../components/ProductSearchForm";
import { ProductCreateForm } from "../components/ProductCreateForm";
import { Pagination } from "../../../shared/components/Pagination";
import { Modal } from "../../../shared/components/Modal";
import { useUserPermissionQuery } from "../../../user/permission/hooks/get/useUserPermissionQuery";

export function ProductPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [productName, setProductName] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fromSearch, setFromSearch] = useState(false);

  const { products, totalPages, loading, switching, error } =
    useProductsPageQuery(productName, page, size);

  const searching = switching && fromSearch;

  const { permissions } = useUserPermissionQuery();
  const canCreateProduct = permissions.includes("PRODUCT_CREATE");

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Products
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Create, search, and manage your products.
        </p>
      </header>

      <section
        aria-labelledby="product-management-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="product-management-title"
                className="text-lg font-semibold text-foreground"
              >
                Manage products
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Add a product or find one by product.
              </p>
            </div>
            {canCreateProduct && (
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto sm:text-sm"
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <FiPlus aria-hidden="true" className="h-4 w-4" />
                Add product
              </button>
            )}
          </div>
        </div>

        <div className="border-b border-border px-4 py-4 sm:px-6">
          <ProductSearchForm
            searching={searching}
            onSearch={(name) => {
              setFromSearch(true);
              setProductName(name);
              setPage(0);
            }}
            onClear={() => {
              setFromSearch(false);
              setProductName("");
              setPage(0);
            }}
          />
        </div>

        <ProductList
          products={products}
          loading={loading || switching}
          error={error}
        />

        <div className="border-t border-border px-4 py-4 sm:px-6">
          <Pagination
            page={page}
            totalPages={totalPages}
            size={size}
            onPageChange={(nextPage) => {
              setFromSearch(false);
              setPage(nextPage);
            }}
            onSizeChange={(nextSize) => {
              setFromSearch(false);
              setSize(nextSize);
              setPage(0);
            }}
          />
        </div>
      </section>

      {isCreateModalOpen && (
        <Modal title="Add product" onClose={() => setIsCreateModalOpen(false)}>
          <ProductCreateForm
            onCancel={() => setIsCreateModalOpen(false)}
            onSuccess={() => {
              setIsCreateModalOpen(false);
              setSuccessMessage("Product created successfully.");
            }}
          />
        </Modal>
      )}

      {successMessage && (
        <Modal title="Success" onClose={() => setSuccessMessage(null)}>
          <div className="flex flex-col gap-5">
            <p
              className="flex items-center gap-3 text-sm leading-6 text-foreground"
              role="status"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"
              >
                <FiCheck className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">{successMessage}</span>
            </p>
            <div className="flex justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto sm:text-sm"
                type="button"
                onClick={() => setSuccessMessage(null)}
              >
                <FiCheck aria-hidden="true" className="h-4 w-4" />
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
