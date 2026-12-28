import { FiEye } from "react-icons/fi";
import { Link } from "react-router-dom";
import type { Inventory } from "../types/Inventory";
import { TableSkeleton } from "../../../shared/components/TableSkeleton";

interface InventoryListProps {
  inventories: Inventory[];
  loading: boolean;
  error: unknown;
}

interface InventoryItemProps {
  inventory: Inventory;
}

function InventoryItem({ inventory }: InventoryItemProps) {
  return (
    <tr className="border-t border-border transition hover:bg-page/70">
      <td className="px-3 py-4 sm:px-6">
        <span className="min-w-0 break-words text-sm font-medium text-foreground">
          {inventory.productName}
        </span>
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand uppercase">
          {inventory.categoryName}
        </span>
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        {inventory.sku}
      </td>
      <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
        {inventory.quantity}
      </td>
      <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
        {inventory.reorderLevel}
      </td>
      <td className="px-3 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link
            aria-label={`View inventory details for ${inventory.productName}`}
            className="inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-sm font-medium text-brand transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            to={`/inventories/${inventory.id}`}
            title="View Inventory Details"
          >
            <FiEye aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}

export function InventoryList({
  inventories,
  loading,
  error,
}: InventoryListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[64rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="w-64 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Product
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Category
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              SKU
            </th>
            <th
              className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Quantity
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Reorder level
            </th>
            <th
              className="w-32 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <TableSkeleton columnCount={6} label="Loading inventory..." />
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                colSpan={6}
                role="alert"
              >
                Failed to load inventory.
              </td>
            </tr>
          )}
          {!loading && !error && inventories.length === 0 && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={6}
              >
                No inventory found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            inventories.map((inventory) => (
              <InventoryItem key={inventory.id} inventory={inventory} />
            ))}
        </tbody>
      </table>
    </div>
  );
}
