import { useState } from "react";
import { FiEye, FiLoader } from "react-icons/fi";
import { useParams } from "react-router-dom";
import { PdfPreviewModal } from "../../../shared/components/PdfPreviewModal";
import type { GeneratedSaleReceipt } from "../types/Sale";
import { useGenerateSaleReceiptMutation } from "../hooks/get/useGenerateSaleReceiptMutation";
import { useSaleQuery } from "../hooks/get/useSaleQuery";



interface SaleDetailItemProps {
  label: string;
  value: string | number;
  badge?: boolean;
}

function SaleDetailItem({ label, value, badge = false }: SaleDetailItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {badge ? (
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
            {value}
          </span>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export function SaleDetailPage() {
  const { id } = useParams();
  const { sale, loading, error } = useSaleQuery(Number(id));
  const { generateReceipt, generating, error: receiptError } =
    useGenerateSaleReceiptMutation();
  const [receiptDownloaded, setReceiptDownloaded] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState<GeneratedSaleReceipt | null>(
    null,
  );

  if (loading) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading sale...
      </p>
    );
  }

  if (error) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load sale.
      </p>
    );
  }

  if (!sale) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Sale not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {sale && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="p-4 sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                  Sale details
                </p>
                <h1
                  id="sale-details-title"
                  className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  Receipt: {sale.receiptNumber}
                </h1>
                <p className="mt-2 text-sm text-muted">
                  Status: {" "}
                  <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
                    {sale.status}
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                  disabled={generating}
                  type="button"
                  onClick={() => {
                    setReceiptDownloaded(false);
                    generateReceipt(
                      { id: sale.id, receiptNumber: sale.receiptNumber },
                      { onSuccess: setReceiptPreview },
                    );
                  }}
                >
                  {generating ? (
                    <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
                  ) : (
                    <FiEye aria-hidden="true" className="h-4 w-4" />
                  )}
                  {generating ? "Loading..." : "View Receipt"}
                </button>
              </div>
            </header>

            {(receiptDownloaded || receiptError) && (
              <p
                className={`mt-4 text-sm ${receiptError ? "text-danger" : "text-emerald-600"}`}
                role={receiptError ? "alert" : "status"}
              >
                {receiptError
                  ? "Could not generate the receipt. Please try again."
                  : "Receipt downloaded successfully."}
              </p>
            )}

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <SaleDetailItem label="Subtotal" value={sale.subtotal} />
              <SaleDetailItem
                label="Discount"
                value={sale.discount === 0 ? "No Discount" : sale.discount}
              />
              <SaleDetailItem label="Total amount" value={sale.totalAmount} />
              <SaleDetailItem label="Amount paid" value={sale.amountPaid} />
              <SaleDetailItem label="Change amount" value={sale.changeAmount} />
              <SaleDetailItem
                label="Payment method"
                value={sale.paymentMethod}
                badge
              />
              <SaleDetailItem label="Created date" value={sale.createdAt} />
            </dl>

            <section
              aria-labelledby="sale-items-title"
              className="mt-6 border-t border-border pt-6"
            >
              <header>
                <h2
                  id="sale-items-title"
                  className="text-lg font-semibold text-foreground"
                >
                  Sale items
                </h2>
              </header>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[40rem] table-fixed border-collapse text-left">
                  <thead className="bg-page/70">
                    <tr>
                      <th
                        className="w-64 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
                        scope="col"
                      >
                        Product
                      </th>
                      <th
                        className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
                        scope="col"
                      >
                        Quantity
                      </th>
                      <th
                        className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
                        scope="col"
                      >
                        Unit price
                      </th>
                      <th
                        className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
                        scope="col"
                      >
                        Line total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sale.items.map((item) => (
                      <tr
                        className="border-t border-border transition hover:bg-page/70"
                        key={item.productId}
                      >
                        <td className="break-words px-3 py-4 text-sm font-medium text-foreground sm:px-6">
                          {item.productName}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
                          {item.saleQuantity}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-muted sm:px-6">
                          {item.unitPrice}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-foreground sm:px-6">
                          {item.lineTotal}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </section>
      )}
      {receiptPreview && (
        <PdfPreviewModal
          title={`Receipt ${sale.receiptNumber} preview`}
          file={receiptPreview.file}
          filename={receiptPreview.filename}
          onClose={() => setReceiptPreview(null)}
        />
      )}
    </div>
  );
}
