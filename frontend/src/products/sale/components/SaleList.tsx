import { FiEye } from "react-icons/fi";
import { Link } from "react-router-dom";
import type { Sale } from "../types/Sale";
import { TableSkeleton } from "../../../shared/components/TableSkeleton";

interface SaleListProps {
  sales: Sale[];
  loading: boolean;
  error: unknown;
}

interface SaleItemProps {
  sale: Sale;
}

function SaleItem({ sale }: SaleItemProps) {
  return (
    <tr className="border-t border-border transition hover:bg-page/70">
      <td className="break-words px-3 py-4 text-sm font-medium text-foreground sm:px-6">
        {sale.receiptNumber}
      </td>
      <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
        {sale.subtotal}
      </td>
      <td className="whitespace-nowrap px-3 py-4 text-sm text-muted sm:px-6">
        {sale.discount === 0 ? "No Discount" : sale.discount}
      </td>
      <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
        {sale.totalAmount}
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
          {sale.paymentMethod}
        </span>
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
          {sale.status}
        </span>
      </td>
      <td className="px-3 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link
            aria-label={`View sale details for receipt ${sale.receiptNumber}`}
            className="inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-sm font-medium text-brand transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            to={`/sales/${sale.id}`}
            title="View Sale Details"
          >
            <FiEye aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}

export function SaleList({ sales, loading, error }: SaleListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[64rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="w-40 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Receipt
            </th>
            <th
              className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Subtotal
            </th>
            <th
              className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Discount
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Total amount
            </th>
            <th
              className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Payment method
            </th>
            <th
              className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Status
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
            <TableSkeleton columnCount={7} label="Loading sales..." />
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                colSpan={7}
                role="alert"
              >
                Failed to load sales.
              </td>
            </tr>
          )}
          {!loading && !error && sales.length === 0 && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={7}
              >
                No sales found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            sales.map((sale) => <SaleItem key={sale.id} sale={sale} />)}
        </tbody>
      </table>
    </div>
  );
}
