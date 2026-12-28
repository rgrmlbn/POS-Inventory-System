import { useParams } from "react-router-dom";
import { usePurchaseQuery } from "../hooks/get/usePurchaseQuery";

interface PurchaseDetailItemProps {
  label: string;
  value: string | number;
  badge?: boolean;
}

function PurchaseDetailItem({
  label,
  value,
  badge = false,
}: PurchaseDetailItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {badge ? (
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand uppercase">
            {value}
          </span>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export function PurchaseDetailPage() {
  const { id } = useParams();
  const { purchase, loading, error } = usePurchaseQuery(Number(id));

  if (loading) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading purchase...
      </p>
    );
  }

  if (error) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load purchase.
      </p>
    );
  }

  if (!purchase) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Purchase not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {purchase && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="p-4 sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                  Purchase details
                </p>
                <h1
                  id="purchase-details-title"
                  className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {purchase.productName}
                </h1>
                <p className="mt-2 text-sm text-muted">
                  Supplier: {" "}
                  <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand uppercase">
                    {purchase.supplierName}
                  </span>
                </p>
              </div>
            </header>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <PurchaseDetailItem
                label="Quantity"
                value={purchase.purchaseQuantity}
              />
              <PurchaseDetailItem label="Unit cost" value={purchase.unitCost} />
              <PurchaseDetailItem label="Total cost" value={purchase.totalCost} />
              <PurchaseDetailItem
                label="Supplier"
                value={purchase.supplierName}
                badge
              />
              <PurchaseDetailItem label="Note" value={purchase.note} />
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}
