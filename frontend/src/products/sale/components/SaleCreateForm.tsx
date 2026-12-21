import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { FiCamera, FiCheck, FiX } from "react-icons/fi";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { TransactionSummary } from "../../../shared/components/TransactionSummary";
import type { Product } from "../../product/types/Product";
import { useCreateSaleMutation } from "../hooks/post/useCreateSaleMutation";
import { useCreateSaleScanSessionMutation } from "../hooks/post/useCreateSaleScanSessionMutation";
import { useSaleScanSession } from "../hooks/useSaleScanSession";
import { SaleService } from "../services/SaleService";
import type {
  SaleCreateRequest,
  SaleFormValues,
  SaleScanMessage,
} from "../types/Sale";
import { SaleScanSessionCard } from "./SaleScanSessionCard";

interface SaleCreateFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

interface SaleScanToast {
  title: string;
  message: string;
  tone: "success" | "error";
}

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function SaleCreateForm({ onCancel, onSuccess }: SaleCreateFormProps) {
  const { createSale, creating } = useCreateSaleMutation();
  const { createScanSession, creatingScanSession } =
    useCreateSaleScanSessionMutation();
  const [pendingSale, setPendingSale] = useState<SaleCreateRequest | null>(
    null,
  );
  const [scanSessionId, setScanSessionId] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [scanToast, setScanToast] = useState<SaleScanToast | null>(null);
  const [closingScanSession, setClosingScanSession] = useState(false);
  const [scannedProducts, setScannedProducts] = useState<Product[]>([]);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<SaleFormValues>({
    defaultValues: {
      items: [],
      discount: 0,
      paymentMethod: "CASH",
      amountPaid: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const handleScanMessage = useCallback(
    (message: SaleScanMessage) => {
      setScanMessage(message.message);

      if (message.status === "SESSION_CLOSED") {
        setScanSessionId(null);
        return;
      }

      if (!message.product) {
        setScanToast({
          title: "Product not added",
          message: message.message,
          tone: "error",
        });
        return;
      }

      const scannedProduct = message.product;
      const items = getValues("items");
      const productIndex = items.findIndex(
        (item) => item.productId === scannedProduct.id,
      );
      const currentQuantity =
        productIndex >= 0 ? Number(items[productIndex].quantity) || 0 : 0;

      setScannedProducts((currentProducts) => {
        const productIndex = currentProducts.findIndex(
          (product) => product.id === scannedProduct.id,
        );
        if (productIndex < 0) {
          return [...currentProducts, scannedProduct];
        }

        return currentProducts.map((product, index) =>
          index === productIndex ? scannedProduct : product,
        );
      });

      if (message.status === "OUT_OF_STOCK") {
        setScanToast({
          title: "Out of stock",
          message: message.message,
          tone: "error",
        });
        return;
      }

      if (message.status !== "PRODUCT_SCANNED") {
        setScanToast({
          title: "Product not added",
          message: message.message,
          tone: "error",
        });
        return;
      }

      if (scannedProduct.availableQuantity <= currentQuantity) {
        setScanToast({
          title: "Not enough stock",
          message:
            scannedProduct.availableQuantity <= 0
              ? `${scannedProduct.productName} is out of stock.`
              : `Only ${scannedProduct.availableQuantity} in stock; this sale already has ${currentQuantity}.`,
          tone: "error",
        });
        return;
      }

      if (productIndex >= 0) {
        const nextQuantity = currentQuantity + 1;
        setValue(`items.${productIndex}.quantity`, currentQuantity + 1, {
          shouldDirty: true,
          shouldValidate: true,
        });
        setScanToast({
          title: "Quantity increased",
          message: `${scannedProduct.productName} quantity is now ${nextQuantity}.`,
          tone: "success",
        });
        return;
      }

      append({ productId: scannedProduct.id, quantity: 1 });
      setScanToast({
        title: "Product added",
        message: `${scannedProduct.productName} was added to the sale.`,
        tone: "success",
      });
    },
    [append, getValues, setValue],
  );

  const { connected: scanConnected, connectionError } = useSaleScanSession(
    scanSessionId,
    handleScanMessage,
  );

  useEffect(() => {
    if (!scanSessionId) return;

    return () => {
      void SaleService.closeScanSession(scanSessionId).catch((error: unknown) => {
        console.error("Could not close the sale scan session.", error);
      });
    };
  }, [scanSessionId]);

  useEffect(() => {
    if (!scanToast) return;

    const timeoutId = window.setTimeout(() => setScanToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [scanToast]);

  const watchedItems = useWatch({ control, name: "items" });
  const watchedDiscount = useWatch({ control, name: "discount" });
  const watchedAmountPaid = useWatch({ control, name: "amountPaid" });

  const subtotal = (watchedItems ?? []).reduce((sum, item) => {
    const product = scannedProducts.find(
      (candidate) => candidate.id === item.productId,
    );
    const quantity = Number(item.quantity) || 0;

    return product ? sum + product.sellingPrice * quantity : sum;
  }, 0);

  const discount = Number.isFinite(watchedDiscount)
    ? (watchedDiscount ?? 0)
    : 0;

  const total = Math.max(subtotal - discount, 0);

  const amountPaid = Number.isFinite(watchedAmountPaid)
    ? (watchedAmountPaid ?? 0)
    : 0;

  const changeAmount = Math.max(amountPaid - total, 0);

  function onSubmit(values: SaleFormValues) {
    clearErrors("root.server");
    setPendingSale({
      items: values.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      discount: values.discount ?? 0,
      paymentMethod: values.paymentMethod,
      amountPaid: values.amountPaid,
    });
  }

  function startPhoneScanning() {
    setScanError(null);
    setScanMessage(null);
    createScanSession(undefined, {
      onSuccess: (session) => setScanSessionId(session.sessionId),
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to start phone scanning.")
          : "Failed to start phone scanning.";
        setScanError(message);
      },
    });
  }

  async function finishPhoneScanning() {
    if (!scanSessionId) return;

    setClosingScanSession(true);
    setScanError(null);
    try {
      await SaleService.closeScanSession(scanSessionId);
      setScanSessionId(null);
      setScanMessage("Phone scanning ended.");
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message ?? "Failed to end phone scanning.")
        : "Failed to end phone scanning.";
      setScanError(message);
    } finally {
      setClosingScanSession(false);
    }
  }

  function confirmCreate() {
    if (!pendingSale) return;

    createSale(pendingSale, {
      onSuccess: () => {
        reset();
        setScannedProducts([]);
        onSuccess();
      },
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to create sale.")
          : "Failed to create sale.";

        setError("root.server", { type: "server", message });
        setPendingSale(null);
      },
    });
  }

  if (pendingSale) {
    return (
      <ConfirmationStep
        isSubmitting={creating}
        confirmLabel="Confirm sale"
        submittingLabel="Creating..."
        onBack={() => setPendingSale(null)}
        onConfirm={confirmCreate}
      />
    );
  }

  return (
    <form
      className="flex w-full flex-col gap-4 sm:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {scanToast && (
        <div
          aria-live={scanToast.tone === "error" ? "assertive" : "polite"}
          className={`sticky top-0 z-20 flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${
            scanToast.tone === "error"
              ? "border-danger/25 bg-danger/10 text-danger"
              : "border-emerald-500/25 bg-emerald-500/10 text-foreground"
          }`}
          role={scanToast.tone === "error" ? "alert" : "status"}
        >
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
              scanToast.tone === "error"
                ? "bg-danger/10 text-danger"
                : "bg-emerald-500/15 text-emerald-700"
            }`}
          >
            {scanToast.tone === "error" ? (
              <FiX className="h-4 w-4" />
            ) : (
              <FiCheck className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{scanToast.title}</p>
            <p className="mt-0.5 text-sm leading-5">{scanToast.message}</p>
          </div>
          <button
            aria-label="Dismiss scan notification"
            className="-mr-2 -mt-2 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-current/70 transition hover:bg-black/5 hover:text-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            type="button"
            onClick={() => setScanToast(null)}
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
          <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Scan products with your phone
                </h2>
                <p className="mt-1 text-sm leading-5 text-muted">
                  Connect a phone camera to add scanned products to this sale.
                </p>
              </div>
              {!scanSessionId && (
                <button
                  className="inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                  type="button"
                  disabled={creating || creatingScanSession}
                  onClick={startPhoneScanning}
                >
                  <FiCamera aria-hidden="true" className="h-4 w-4" />
                  {creatingScanSession ? "Starting..." : "Connect phone"}
                </button>
              )}
            </div>

            {scanSessionId && (
              <>
                <p className="text-sm text-muted" role="status">
                  {scanConnected
                    ? "Ready. Scan the QR code with your phone."
                    : connectionError ?? "Connecting to the scan service..."}
                </p>
                {scanConnected && (
                  <SaleScanSessionCard
                    sessionId={scanSessionId}
                    closing={closingScanSession}
                    message={scanMessage}
                    onClose={finishPhoneScanning}
                  />
                )}
              </>
            )}
            {scanMessage && !scanSessionId && (
              <p className="text-sm text-muted" role="status">
                {scanMessage}
              </p>
            )}
            {scanError && (
              <p className="text-sm text-danger" role="alert">
                {scanError}
              </p>
            )}
          </section>

          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">
              Scanned products
            </h2>
            {fields.map((field, index) => {
              const quantityError = errors.items?.[index]?.quantity;
              const productId = watchedItems?.[index]?.productId;
              const selectedProduct = scannedProducts.find(
                (product) => product.id === productId,
              );

              return (
                <div
                  key={field.id}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-page p-4"
                >
                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-end">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted">Product</p>
                      <p className="mt-1 break-words text-sm font-semibold text-foreground">
                        {selectedProduct?.productName ?? `Product ${productId}`}
                      </p>
                    </div>
                    <div className="flex min-w-0 flex-col gap-2">
                      <label
                        className="text-xs font-medium text-foreground sm:text-sm"
                        htmlFor={`sale-quantity-${field.id}`}
                      >
                        Sale quantity
                      </label>
                      <input
                        id={`sale-quantity-${field.id}`}
                        aria-invalid={Boolean(quantityError)}
                        aria-describedby={
                          quantityError
                            ? `sale-quantity-error-${field.id}`
                            : undefined
                        }
                        type="number"
                        min="1"
                        max={selectedProduct?.availableQuantity}
                        step="1"
                        disabled={creating}
                        className={getInputClass(Boolean(quantityError))}
                        {...register(`items.${index}.quantity`, {
                          valueAsNumber: true,
                          validate: (value) => {
                            if (!Number.isInteger(value) || value < 1) {
                              return "Quantity must be a positive whole number";
                            }
                            if (
                              selectedProduct &&
                              value > selectedProduct.availableQuantity
                            ) {
                              return `Only ${selectedProduct.availableQuantity} in stock`;
                            }
                            return true;
                          },
                        })}
                      />
                      {quantityError && (
                        <p
                          id={`sale-quantity-error-${field.id}`}
                          className="text-sm text-danger"
                        >
                          {quantityError.message}
                        </p>
                      )}
                    </div>
                  </div>
                  {selectedProduct && (
                    <div className="flex flex-wrap items-center gap-x-2 text-xs leading-4 text-muted">
                      <p>Unit price: {selectedProduct.sellingPrice}</p>
                      <p>Stock: {selectedProduct.availableQuantity}</p>
                    </div>
                  )}
                  <button
                    className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-fit"
                    type="button"
                    disabled={creating}
                    onClick={() => remove(index)}
                  >
                    Remove product
                  </button>
                </div>
              );
            })}

            {fields.length === 0 && (
              <p className="text-sm text-muted" role="status">
                No products scanned yet. Connect your phone and scan a product
                barcode.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">
              Payment details
            </h2>
            <div className="flex min-w-0 flex-col gap-2">
              <label
                className="text-xs font-medium text-foreground sm:text-sm"
                htmlFor="sale-discount"
              >
                Discount (optional)
              </label>
              <input
                id="sale-discount"
                aria-invalid={Boolean(errors.discount)}
                aria-describedby={
                  errors.discount ? "sale-discount-error" : undefined
                }
                type="number"
                min="0"
                step="0.01"
                disabled={creating}
                className={getInputClass(Boolean(errors.discount))}
                {...register("discount", {
                  valueAsNumber: true,
                  validate: (value) =>
                    value === undefined ||
                    (Number.isFinite(value) && value >= 0) ||
                    "Discount must be a non-negative amount",
                })}
              />
              {errors.discount && (
                <p id="sale-discount-error" className="text-sm text-danger">
                  {errors.discount.message}
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label
                className="text-xs font-medium text-foreground sm:text-sm"
                htmlFor="sale-payment-method"
              >
                Payment method
              </label>
              <select
                id="sale-payment-method"
                aria-invalid={Boolean(errors.paymentMethod)}
                aria-describedby={
                  errors.paymentMethod ? "sale-payment-method-error" : undefined
                }
                disabled={creating}
                className={getInputClass(Boolean(errors.paymentMethod))}
                {...register("paymentMethod", {
                  required: "Payment method is required",
                })}
              >
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="EWALLET">E-wallet</option>
              </select>
              {errors.paymentMethod && (
                <p
                  id="sale-payment-method-error"
                  className="text-sm text-danger"
                >
                  {errors.paymentMethod.message}
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label
                className="text-xs font-medium text-foreground sm:text-sm"
                htmlFor="sale-amount-paid"
              >
                Amount paid
              </label>
              <input
                id="sale-amount-paid"
                aria-invalid={Boolean(errors.amountPaid)}
                aria-describedby={
                  errors.amountPaid ? "sale-amount-paid-error" : undefined
                }
                type="number"
                min="0"
                step="0.01"
                disabled={creating}
                className={getInputClass(Boolean(errors.amountPaid))}
                {...register("amountPaid", {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isFinite(value) && value >= 0) ||
                    "Enter a valid non-negative amount paid",
                })}
              />
              {errors.amountPaid && (
                <p id="sale-amount-paid-error" className="text-sm text-danger">
                  {errors.amountPaid.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <TransactionSummary
          title="Sale summary"
          items={[
            { label: "Subtotal", value: subtotal.toFixed(2) },
            { label: "Discount", value: discount.toFixed(2) },
            { label: "Total", value: total.toFixed(2) },
            { label: "Amount paid", value: amountPaid.toFixed(2) },
            { label: "Change", value: changeAmount.toFixed(2) },
          ]}
        >
          {amountPaid > 0 && amountPaid < total && (
            <p
              className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
              role="alert"
            >
              Amount paid is less than the total amount.
            </p>
          )}
        </TransactionSummary>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        {scanSessionId && (
          <p className="self-center text-sm text-muted" role="status">
            Finish phone scanning before reviewing the sale.
          </p>
        )}
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={
            creating ||
            Boolean(scanSessionId) ||
            fields.length === 0
          }
        >
          <FiCheck aria-hidden="true" className="h-4 w-4" />
          Review sale
        </button>
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          disabled={creating}
          onClick={onCancel}
        >
          <FiX aria-hidden="true" className="h-4 w-4" />
          Cancel
        </button>
      </div>

      {errors.root?.server && (
        <p
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
