import { useState } from "react";
import { FiArrowLeft, FiCheck, FiEdit2 } from "react-icons/fi";
import { Link, useParams } from "react-router-dom";
import { Modal } from "../../../shared/components/Modal";
import { InventoryEditForm } from "../components/InventoryEditForm";
import { useInventoryQuery } from "../hooks/get/useInventoryQuery";

interface InventoryDetailItemProps {
  label: string;
  value: string | number;
}

function InventoryDetailItem({ label, value }: InventoryDetailItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </dd>
    </div>
  );
}

export function InventoryDetailPage() {
  const { id } = useParams();
  const { inventory, loading, error } = useInventoryQuery(Number(id));
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function closeSuccessModal() {
    setSuccessMessage(null);
  }

  if (loading && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading inventory...
      </p>
    );
  }

  if (error && !successMessage) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load inventory details.
      </p>
    );
  }

  if (!inventory && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Inventory not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        to="/inventories"
      >
        <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to inventories
      </Link>

      {inventory && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="p-4 sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                  Inventory details
                </p>
                <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {inventory.productName}
                </h1>
                <p className="mt-2 text-sm text-muted">
                  {inventory.categoryName}
                </p>
              </div>
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                type="button"
                onClick={() => setIsEditing(true)}
              >
                <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                Edit
              </button>
            </header>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <InventoryDetailItem label="SKU" value={inventory.sku} />
              <InventoryDetailItem label="Quantity" value={inventory.quantity} />
              <InventoryDetailItem
                label="Reorder level"
                value={inventory.reorderLevel}
              />
            </dl>
          </div>
        </section>
      )}

      {isEditing && inventory && (
        <Modal
          title="Edit inventory"
          onClose={() => setIsEditing(false)}
        >
          <InventoryEditForm
            key={inventory.id}
            inventory={inventory}
            onCancel={() => setIsEditing(false)}
            onSuccess={(quantity) => {
              setIsEditing(false);
              setSuccessMessage(
                `Inventory for "${inventory.productName}" was updated to ${quantity}.`,
              );
            }}
          />
        </Modal>
      )}

      {successMessage && (
        <Modal title="Success" onClose={closeSuccessModal}>
          <div className="flex flex-col gap-5">
            <p
              className="flex items-center gap-3 text-sm leading-6 text-foreground"
              role="status"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <FiCheck aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">{successMessage}</span>
            </p>
            <div className="flex justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto sm:text-sm"
                type="button"
                onClick={closeSuccessModal}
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
