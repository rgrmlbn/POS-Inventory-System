import axios from "axios";
import { useState } from "react";
import { FiArrowLeft, FiCheck, FiLoader, FiPlus, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useProductsQuery } from "../../product/hooks/get/useProductsQuery";
import { useCreatePurchaseMutation } from "../hooks/post/useCreatePurchaseMutation";
import type { Purchase, PurchaseCreateRequest } from "../types/Purchase";

interface PurchaseCreateFormProps {
  onCancel: () => void;
  onSuccess: (purchase: Purchase) => void;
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
    useState<PurchaseCreateRequest | null>(null);

  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useProductsQuery();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<PurchaseCreateRequest>({
    defaultValues: {
      productId: 0,
      purchaseQuantity: 1,
      unitCost: 0,
      supplierName: "",
      note: "",
    },
  });

  function onSubmit(values: PurchaseCreateRequest) {
    clearErrors("root.server");
    setPendingPurchase({
      ...values,
      supplierName: values.supplierName.trim(),
      note: values.note?.trim() || "",
    });
  }

  function confirmCreate() {
    if (!pendingPurchase) return;

    createPurchase(pendingPurchase, {
      onSuccess: (purchase) => {
        reset();
        onSuccess(purchase);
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
    const productName =
      products.find((product) => product.id === pendingPurchase.productId)
        ?.productName ?? "the selected product";
    const totalCost =
      pendingPurchase.purchaseQuantity * pendingPurchase.unitCost;

    return (
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted">
          Are you sure you want to add a purchase for{" "}
          <strong className="break-words font-semibold text-foreground">
            {productName}
          </strong>
          ?
        </p>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
            <dt className="text-xs font-medium text-muted sm:text-sm">
              Quantity
            </dt>
            <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
              {pendingPurchase.purchaseQuantity}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
            <dt className="text-xs font-medium text-muted sm:text-sm">
              Unit cost
            </dt>
            <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
              {pendingPurchase.unitCost}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
            <dt className="text-xs font-medium text-muted sm:text-sm">
              Total cost
            </dt>
            <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
              {totalCost}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
            <dt className="text-xs font-medium text-muted sm:text-sm">
              Supplier
            </dt>
            <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
              {pendingPurchase.supplierName}
            </dd>
          </div>
        </dl>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={creating}
            onClick={() => setPendingPurchase(null)}
          >
            <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back
          </button>
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={creating}
            onClick={confirmCreate}
          >
            {creating ? (
              <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <FiCheck aria-hidden="true" className="h-4 w-4" />
            )}
            {creating ? "Adding..." : "Confirm add"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="flex w-full flex-col gap-4 sm:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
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
              (Number.isInteger(value) && value > 0) || "A product is required",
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
          {creating ? "Adding..." : "Review purchase"}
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
