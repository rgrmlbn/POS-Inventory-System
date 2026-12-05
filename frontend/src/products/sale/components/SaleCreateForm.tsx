import axios from "axios";
import { useState } from "react";
import { FiArrowLeft, FiCheck, FiLoader, FiPlus, FiX } from "react-icons/fi";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useProductsQuery } from "../../product/hooks/get/useProductsQuery";
import { useCreateSaleMutation } from "../hooks/post/useCreateSaleMutation";
import type { Sale, SaleCreateRequest } from "../types/Sale";

interface SaleCreateFormProps {
  onCancel: () => void;
  onSuccess: (sale: Sale) => void;
}

interface PendingSale {
  request: SaleCreateRequest;
  subtotal: number;
  total: number;
}

interface SaleSummaryItemProps {
  label: string;
  value: string | number;
}

function SaleSummaryItem({ label, value }: SaleSummaryItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </dd>
    </div>
  );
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
  const [pendingSale, setPendingSale] = useState<PendingSale | null>(null);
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
  } = useForm<SaleCreateRequest>({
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

  function onSubmit(values: SaleCreateRequest) {
    clearErrors("root.server");

    const request: SaleCreateRequest = {
      items: values.items,
      discount: values.discount ?? 0,
      paymentMethod: values.paymentMethod,
      amountPaid: values.amountPaid,
    };
    const saleSubtotal = request.items.reduce((sum, item) => {
      const product = products.find(
        (candidate) => candidate.id === item.productId,
      );

      return product ? sum + product.sellingPrice * item.quantity : sum;
    }, 0);

    setPendingSale({
      request,
      subtotal: saleSubtotal,
      total: Math.max(saleSubtotal - (request.discount ?? 0), 0),
    });
  }

  function confirmCreate() {
    if (!pendingSale) return;

    createSale(pendingSale.request, {
      onSuccess: (sale) => {
        reset();
        onSuccess(sale);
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
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted">
          Review the sale details before confirming.
        </p>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <SaleSummaryItem
            label="Items"
            value={pendingSale.request.items.length}
          />
          <SaleSummaryItem
            label="Subtotal"
            value={pendingSale.subtotal.toFixed(2)}
          />
          <SaleSummaryItem
            label="Discount"
            value={(pendingSale.request.discount ?? 0).toFixed(2)}
          />
          <SaleSummaryItem label="Total" value={pendingSale.total.toFixed(2)} />
          <SaleSummaryItem
            label="Payment method"
            value={pendingSale.request.paymentMethod}
          />
          <SaleSummaryItem
            label="Amount paid"
            value={pendingSale.request.amountPaid.toFixed(2)}
          />
        </dl>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={creating}
            onClick={() => setPendingSale(null)}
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
            {creating ? "Creating..." : "Confirm sale"}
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
              <h2 className="text-lg font-semibold text-foreground">
                Item {index + 1}
              </h2>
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
                <p className="text-xs leading-5 text-muted">
                  Unit price: {selectedProduct.sellingPrice}
                </p>
              )}

              <button
                className="inline-flex min-h-9 w-fit cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70"
                type="button"
                disabled={creating || fields.length === 1}
                onClick={() => remove(index)}
              >
                Remove item
              </button>
            </div>
          );
        })}
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          disabled={creating}
          onClick={() => append({ productId: 0, quantity: 1 })}
        >
          <FiPlus aria-hidden="true" className="h-4 w-4" />
          Add item
        </button>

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
            <p id="sale-payment-method-error" className="text-sm text-danger">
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

      <div>
        <h2 className="text-lg font-semibold text-foreground">Sale summary</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <SaleSummaryItem label="Subtotal" value={subtotal.toFixed(2)} />
          <SaleSummaryItem label="Discount" value={discount.toFixed(2)} />
          <SaleSummaryItem label="Total" value={total.toFixed(2)} />
          <SaleSummaryItem label="Amount paid" value={amountPaid.toFixed(2)} />
          <SaleSummaryItem label="Change" value={changeAmount.toFixed(2)} />
        </dl>
        {amountPaid > 0 && amountPaid < total && (
          <p
            className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
            role="alert"
          >
            Amount paid is less than the total amount.
          </p>
        )}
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
