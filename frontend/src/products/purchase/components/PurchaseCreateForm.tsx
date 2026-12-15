import axios from "axios";
import { useState } from "react";
import { FiLoader, FiPlus, FiX } from "react-icons/fi";
import { useForm, useWatch } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { TransactionSummary } from "../../../shared/components/TransactionSummary";
import { useProductsQuery } from "../../product/hooks/get/useProductsQuery";
import { useCreatePurchaseMutation } from "../hooks/post/useCreatePurchaseMutation";
import type { PurchaseFormValues } from "../types/Purchase";

interface PurchaseCreateFormProps {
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

export function PurchaseCreateForm({
  onCancel,
  onSuccess,
}: PurchaseCreateFormProps) {
  const { createPurchase, creating } = useCreatePurchaseMutation();
  const [pendingPurchase, setPendingPurchase] =
    useState<PurchaseFormValues | null>(null);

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
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<PurchaseFormValues>({
    defaultValues: {
      productId: 0,
      purchaseQuantity: 1,
      unitCost: 0,
      supplierName: "",
      note: "",
    },
  });

  const productId = useWatch({ control, name: "productId" });
  const purchaseQuantity = useWatch({ control, name: "purchaseQuantity" });
  const unitCost = useWatch({ control, name: "unitCost" });
  const supplierName = useWatch({ control, name: "supplierName" });
  const selectedProduct = products.find((product) => product.id === productId);
  const summaryQuantity = Number.isFinite(purchaseQuantity)
    ? purchaseQuantity
    : 0;
  const summaryUnitCost = Number.isFinite(unitCost) ? unitCost : 0;
  const totalCost = summaryQuantity * summaryUnitCost;

  function onSubmit(values: PurchaseFormValues) {
    clearErrors("root.server");
    setPendingPurchase({
      ...values,
      supplierName: values.supplierName.trim(),
      note: values.note.trim() || "",
    });
  }

  function confirmCreate() {
    if (!pendingPurchase) return;

    createPurchase(pendingPurchase, {
      onSuccess: () => {
        reset();
        onSuccess();
      },
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to create purchase.")
          : "Failed to create purchase.";

        setError("root.server", { type: "server", message });
        setPendingPurchase(null);
      },
    });
  }

  if (pendingPurchase) {
    return (
      <ConfirmationStep
        isSubmitting={creating}
        confirmLabel="Confirm add"
        submittingLabel="Adding..."
        onBack={() => setPendingPurchase(null)}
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
          <div className="flex flex-col gap-2">
            <label
              className="block text-xs font-medium text-foreground sm:text-sm"
              htmlFor="purchase-create-product"
            >
              Product
            </label>
            <select
              id="purchase-create-product"
              aria-invalid={Boolean(errors.productId)}
              aria-describedby={
                errors.productId ? "purchase-create-product-error" : undefined
              }
              disabled={
                creating ||
                productsLoading ||
                Boolean(productsError) ||
                products.length === 0
              }
              {...register("productId", {
                valueAsNumber: true,
                validate: (value) =>
                  (Number.isInteger(value) && value > 0) ||
                  "A product is required",
              })}
              className={getInputClass(Boolean(errors.productId))}
            >
              <option value={0}>Select a product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.productName}
                </option>
              ))}
            </select>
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
              <p className="text-sm text-muted">Create a product first.</p>
            )}
            {errors.productId && (
              <p
                id="purchase-create-product-error"
                className="text-sm text-danger"
              >
                {errors.productId.message}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              className="text-xs font-medium text-foreground sm:text-sm"
              htmlFor="purchase-create-quantity"
            >
              Purchase quantity
            </label>
            <input
              id="purchase-create-quantity"
              aria-invalid={Boolean(errors.purchaseQuantity)}
              aria-describedby={
                errors.purchaseQuantity
                  ? "purchase-create-quantity-error"
                  : undefined
              }
              type="number"
              min="1"
              step="1"
              disabled={creating}
              className={getInputClass(Boolean(errors.purchaseQuantity))}
              {...register("purchaseQuantity", {
                valueAsNumber: true,
                validate: (value) =>
                  (Number.isInteger(value) && value > 0) ||
                  "Quantity must be a positive whole number",
              })}
            />
            {errors.purchaseQuantity && (
              <p
                id="purchase-create-quantity-error"
                className="text-sm text-danger"
              >
                {errors.purchaseQuantity.message}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              className="text-xs font-medium text-foreground sm:text-sm"
              htmlFor="purchase-create-unit-cost"
            >
              Unit cost
            </label>
            <input
              id="purchase-create-unit-cost"
              aria-invalid={Boolean(errors.unitCost)}
              aria-describedby={
                errors.unitCost ? "purchase-create-unit-cost-error" : undefined
              }
              type="number"
              min="0"
              step="0.01"
              disabled={creating}
              className={getInputClass(Boolean(errors.unitCost))}
              {...register("unitCost", {
                valueAsNumber: true,
                validate: (value) =>
                  (Number.isFinite(value) && value >= 0) ||
                  "Enter a valid non-negative unit cost",
              })}
            />
            {errors.unitCost && (
              <p
                id="purchase-create-unit-cost-error"
                className="text-sm text-danger"
              >
                {errors.unitCost.message}
              </p>
            )}
            {selectedProduct && (
              <p className="text-xs leading-5 text-muted">
                Current Product Cost Price:{" "}
                {selectedProduct ? selectedProduct.costPrice.toFixed(2) : "—"}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              className="text-xs font-medium text-foreground sm:text-sm"
              htmlFor="purchase-create-supplier"
            >
              Supplier name
            </label>
            <input
              id="purchase-create-supplier"
              aria-invalid={Boolean(errors.supplierName)}
              aria-describedby={
                errors.supplierName
                  ? "purchase-create-supplier-error"
                  : undefined
              }
              type="text"
              disabled={creating}
              className={getInputClass(Boolean(errors.supplierName))}
              {...register("supplierName", {
                required: "Supplier name is required",
                validate: (value) =>
                  value.trim().length > 0 || "Supplier name is required",
              })}
            />
            {errors.supplierName && (
              <p
                id="purchase-create-supplier-error"
                className="text-sm text-danger"
              >
                {errors.supplierName.message}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              className="text-xs font-medium text-foreground sm:text-sm"
              htmlFor="purchase-create-note"
            >
              Note (optional)
            </label>
            <textarea
              id="purchase-create-note"
              disabled={creating}
              aria-invalid={Boolean(errors.note)}
              className={`${getInputClass(Boolean(errors.note))} min-h-24 resize-y`}
              {...register("note")}
            />
          </div>
        </div>

        <TransactionSummary
          title="Purchase summary"
          items={[
            {
              label: "Product",
              value: selectedProduct?.productName ?? "Not selected",
            },
            { label: "Quantity", value: summaryQuantity },
            { label: "Unit cost", value: summaryUnitCost.toFixed(2) },
            { label: "Total cost", value: totalCost.toFixed(2) },
            {
              label: "Supplier",
              value: supplierName?.trim() || "Not specified",
            },
          ]}
        />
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
          {creating ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiPlus aria-hidden="true" className="h-4 w-4" />
          )}
          {creating ? "Adding..." : "Add purchase"}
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
