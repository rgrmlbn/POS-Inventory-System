import { useState } from "react";
import { Pagination } from "../../../shared/components/Pagination";
import { InventoryList } from "../components/InventoryList";
import { InventorySearchForm } from "../components/InventorySearchForm";
import { useInventoriesPageQuery } from "../hooks/get/useInventoriesPageQuery";

export function InventoryPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [productName, setProductName] = useState("");
  const [fromSearch, setFromSearch] = useState(false);

  const { inventories, totalPages, loading, error, switching } =
    useInventoriesPageQuery(productName, page, size);

  const searching = switching && fromSearch;

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Inventories
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Search and manage product inventory.
        </p>
      </header>

      <section
        aria-labelledby="inventory-management-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="inventory-management-title"
                className="text-lg font-semibold text-foreground"
              >
                Manage inventory
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Find inventory by product.
              </p>
            </div>
          </div>
        </div>

        <div className="border-b border-border px-4 py-4 sm:px-6">
          <InventorySearchForm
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

        <InventoryList
          inventories={inventories}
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
    </div>
  );
}
