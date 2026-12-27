import axios from "axios";
import { useMemo, useState } from "react";
import { toSVG } from "bwip-js";
import { FiCamera, FiCheck, FiPlus, FiX } from "react-icons/fi";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { TransactionSummary } from "../../../shared/components/TransactionSummary";
import { useProductsQuery } from "../../product/hooks/get/useProductsQuery";
import { useCreateSaleMutation } from "../hooks/post/useCreateSaleMutation";
import { useSaleScannerLiveUpdates } from "../hooks/useSaleScannerLiveUpdates";
import type { SaleCreateRequest, SaleFormValues } from "../types/Sale";

interface SaleCreateFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

const itemActionButtonClass =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70";

function createScannerQrCode(value: string) {
  try {
    const svg = toSVG({ bcid: "qrcode", text: value, scale: 5, eclevel: "M" });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch {
    return null;
  }
}

export function SaleCreateForm({ onCancel, onSuccess }: SaleCreateFormProps) {
  const { createSale, creating } = useCreateSaleMutation();
  const [pendingSale, setPendingSale] = useState<SaleCreateRequest | null>(
    null,
  );
  const [showPhoneScanner, setShowPhoneScanner] = useState(false);
  const [scanMessage, setScanMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);
  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useProductsQuery();

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<SaleFormValues>({
    defaultValues: {
      items: [{ productId: 0, quantity: 1 }],
      discount: 0,
      paymentMethod: "CASH",
      amountPaid: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = useWatch({ control, name: "items" });
  const watchedDiscount = useWatch({ control, name: "discount" });
  const watchedAmountPaid = useWatch({ control, name: "amountPaid" });

  function handleBarcodeScan(barcode: string) {
    const product = products.find((candidate) => candidate.barcode === barcode);
    if (!product) {
      setScanMessage({
        text: `No product matches barcode ${barcode}.`,
        isError: true,
      });
      return;
    }

    const items = getValues("items");
    const existingIndex = items.findIndex(
      (item) => item.productId === product.id,
    );

    if (existingIndex >= 0) {
      const currentQuantity = Number(items[existingIndex]?.quantity) || 0;
      setValue(`items.${existingIndex}.quantity`, currentQuantity + 1, {
        shouldDirty: true,
        shouldValidate: true,
      });
      clearErrors(`items.${existingIndex}.quantity`);
    } else {
      const emptyIndex = items.findIndex((item) => item.productId === 0);
      if (emptyIndex >= 0) {
        setValue(`items.${emptyIndex}.productId`, product.id, {
          shouldDirty: true,
          shouldValidate: true,
        });
        clearErrors(`items.${emptyIndex}.productId`);
      } else {
        append({ productId: product.id, quantity: 1 });
      }
    }

    setScanMessage({
      text: `${product.productName} added to the sale.`,
      isError: false,
    });
  }

  const {
    connected: scannerConnected,
    connectionError: scannerConnectionError,
  } = useSaleScannerLiveUpdates(
    handleBarcodeScan,
    !pendingSale && !productsLoading && !productsError,
  );

  const scannerUrl = `${window.location.origin}/sales/scanner`;
  const scannerQrCode = useMemo(
    () => createScannerQrCode(scannerUrl),
    [scannerUrl],
  );

  const subtotal = (watchedItems ?? []).reduce((sum, item) => {
    const product = products.find(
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

  function confirmCreate() {
    if (!pendingSale) return;

    createSale(pendingSale, {
      onSuccess: () => {
        reset();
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
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
          <div className="flex flex-col gap-4">
            {fields.map((field, index) => {
              const productIdError = errors.items?.[index]?.productId;
              const quantityError = errors.items?.[index]?.quantity;
              const productId = watchedItems?.[index]?.productId;
              const selectedProduct = products.find(
                (product) => product.id === productId,
              );

              return (
                <div key={field.id} className="flex flex-col gap-3">
                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                    <div className="flex min-w-0 flex-col gap-2">
                      <label
                        className="text-xs font-medium text-foreground sm:text-sm"
                        htmlFor={`sale-product-${field.id}`}
                      >
                        Product
                      </label>
                      <select
                        id={`sale-product-${field.id}`}
                        aria-invalid={Boolean(productIdError)}
                        aria-describedby={
                          productIdError
                            ? `sale-product-error-${field.id}`
                            : undefined
                        }
                        disabled={
                          creating ||
                          productsLoading ||
                          Boolean(productsError) ||
                          products.length === 0
                        }
                        className={getInputClass(Boolean(productIdError))}
                        {...register(`items.${index}.productId`, {
                          valueAsNumber: true,
                          validate: (value) =>
                            (Number.isInteger(value) && value > 0) ||
                            "A product is required",
                        })}
                      >
                        <option value={0}>Select a product</option>
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.productName}
                          </option>
                        ))}
                      </select>
                      {productIdError && (
                        <p
                          id={`sale-product-error-${field.id}`}
                          className="text-sm text-danger"
                        >
                          {productIdError.message}
                        </p>
                      )}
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
                        step="1"
                        disabled={creating}
                        className={getInputClass(Boolean(quantityError))}
                        {...register(`items.${index}.quantity`, {
                          valueAsNumber: true,
                          validate: (value) =>
                            (Number.isInteger(value) && value > 0) ||
                            "Quantity must be a positive whole number",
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

                  <div className="grid w-full max-w-[17rem] grid-cols-2 gap-2">
                    {index === fields.length - 1 && (
                      <button
                        className={itemActionButtonClass}
                        type="button"
                        disabled={creating}
                        onClick={() => append({ productId: 0, quantity: 1 })}
                      >
                        <FiPlus aria-hidden="true" className="h-4 w-4" />
                        Add item
                      </button>
                    )}
                    <button
                      className={itemActionButtonClass}
                      type="button"
                      disabled={creating || fields.length === 1}
                      onClick={() => remove(index)}
                    >
                      Remove item
                    </button>
                  </div>
                </div>
              );
            })}

            {productsLoading && (
              <p className="text-sm text-muted" role="status">
                Loading products...
              </p>
            )}
            {productsError && (
              <p className="text-sm text-danger" role="alert">
                Failed to load products.
              </p>
            )}
            {!productsLoading && !productsError && products.length === 0 && (
              <p className="text-sm text-muted">No products found.</p>
            )}

            <div className="rounded-xl border border-border bg-page/50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Scan products with your phone
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Open the scanner page on your phone. Scans appear in this sale.
                  </p>
                </div>
                <button
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-70"
                  type="button"
                  disabled={creating}
                  onClick={() => setShowPhoneScanner((visible) => !visible)}
                >
                  <FiCamera aria-hidden="true" className="h-4 w-4" />
                  {showPhoneScanner ? "Hide phone link" : "Show phone link"}
                </button>
              </div>

              {showPhoneScanner && (
                <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center">
                  {scannerQrCode ? (
                    <img
                      className="h-40 w-40 rounded-lg border border-border bg-white p-2"
                      src={scannerQrCode}
                      alt="QR code to open the sale barcode scanner on your phone"
                    />
                  ) : (
                    <p className="text-sm text-danger" role="alert">
                      Could not generate the scanner QR code.
                    </p>
                  )}
                  <div className="flex flex-col gap-2 text-sm">
                    <a
                      className="break-all font-medium text-brand underline underline-offset-2"
                      href={scannerUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Open the phone scanner
                    </a>
                    <p
                      className={
                        scannerConnected ? "text-emerald-700" : "text-muted"
                      }
                      role="status"
                    >
                      {scannerConnected
                        ? "This sale is ready to receive scans."
                        : scannerConnectionError
                          ? "Waiting for the sale scanner connection..."
                          : "Connecting this sale to the scanner..."}
                    </p>
                    {scanMessage && (
                      <p
                        className={scanMessage.isError ? "text-danger" : "text-emerald-700"}
                        role={scanMessage.isError ? "alert" : "status"}
                      >
                        {scanMessage.text}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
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
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={
            creating ||
            productsLoading ||
            Boolean(productsError) ||
            products.length === 0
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
