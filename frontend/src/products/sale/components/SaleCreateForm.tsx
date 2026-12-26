import axios from "axios";
import { useState } from "react";
import { FiCheck, FiPlus, FiX } from "react-icons/fi";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { TransactionSummary } from "../../../shared/components/TransactionSummary";
import { useProductsQuery } from "../../product/hooks/get/useProductsQuery";
import { useCreateSaleMutation } from "../hooks/post/useCreateSaleMutation";
import type { SaleCreateRequest, SaleFormValues } from "../types/Sale";

interface SaleCreateFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

type SaleCreateFormValues = SaleFormValues & { productToAdd: number };

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function SaleCreateForm({ onCancel, onSuccess }: SaleCreateFormProps) {
  const { createSale, creating } = useCreateSaleMutation();
  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useProductsQuery();
  const [pendingSale, setPendingSale] = useState<SaleCreateRequest | null>(
    null,
  );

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
  } = useForm<SaleCreateFormValues>({
    defaultValues: {
      items: [],
      productToAdd: 0,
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
  const selectedProductId = useWatch({ control, name: "productToAdd" }) ?? 0;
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

  function onSubmit(values: SaleCreateFormValues) {
    clearErrors("root.server");
    clearErrors("productToAdd");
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

  function addProduct() {
    const product = products.find((item) => item.id === selectedProductId);
    if (!product) {
      setError("productToAdd", {
        type: "validate",
        message: "Choose a product first.",
      });
      return;
    }
    if (product.availableQuantity < 1) {
      setError("productToAdd", {
        type: "validate",
        message: "This product is out of stock.",
      });
      return;
    }

    const items = getValues("items");
    const productIndex = items.findIndex(
      (item) => item.productId === product.id,
    );
    const currentQuantity =
      productIndex >= 0 ? Number(items[productIndex].quantity) || 0 : 0;

    if (currentQuantity >= product.availableQuantity) {
      setError("productToAdd", {
        type: "validate",
        message: `Only ${product.availableQuantity} in stock.`,
      });
      return;
    }

    clearErrors("productToAdd");
    if (productIndex >= 0) {
      setValue(`items.${productIndex}.quantity`, currentQuantity + 1, {
        shouldDirty: true,
        shouldValidate: true,
      });
      return;
    }

    append({ productId: product.id, quantity: 1 });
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
        <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-foreground">
            Add a product
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <label
                className="text-xs font-medium text-foreground sm:text-sm"
                htmlFor="sale-product-select"
              >
                Product
              </label>
              <select
                id="sale-product-select"
                aria-invalid={Boolean(errors.productToAdd)}
                aria-describedby={
                  errors.productToAdd ? "sale-product-select-error" : undefined
                }
                disabled={
                  creating ||
                  productsLoading ||
                  Boolean(productsError) ||
                  products.length === 0
                }
                className={getInputClass(Boolean(errors.productToAdd))}
                {...register("productToAdd", { valueAsNumber: true })}
              >
                <option value={0}>Select a product</option>
                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                    disabled={product.availableQuantity < 1}
                  >
                    {product.productName} — Stock: {product.availableQuantity}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              type="button"
              disabled={
                creating ||
                productsLoading ||
                Boolean(productsError) ||
                !products.some((product) => product.id === selectedProductId)
              }
              onClick={addProduct}
            >
              <FiPlus aria-hidden="true" className="h-4 w-4" />
              Add product
            </button>
          </div>
          {productsLoading && (
            <p className="text-sm text-muted" role="status">
              Loading products...
            </p>
          )}
          {productsError && (
            <p className="text-sm text-danger" role="alert">
              Could not load products. Check that your account can view
              products.
            </p>
          )}
          {!productsLoading && !productsError && products.length === 0 && (
            <p className="text-sm text-muted" role="status">
              No products are available to add.
            </p>
          )}
          {errors.productToAdd && (
            <p
              id="sale-product-select-error"
              className="text-sm text-danger"
              role="alert"
            >
              {errors.productToAdd.message}
            </p>
          )}
        </section>

        <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">
              Sale products
            </h2>
            {fields.map((field, index) => {
              const quantityError = errors.items?.[index]?.quantity;
              const productId = watchedItems?.[index]?.productId;
              const selectedProduct = products.find(
                (product) => product.id === productId,
              );

              return (
                <div
                  key={field.id}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-page p-4"
                >
                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-start">
                    <div className="flex min-w-0 flex-col gap-2">
                      <p className="text-xs font-medium text-foreground sm:text-xs">
                        Product
                      </p>
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-foreground">
                          {selectedProduct?.productName ?? `Product ${productId}`}
                        </p>
                        {selectedProduct && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs leading-4 text-muted">
                            <p>Unit price: {selectedProduct.sellingPrice}</p>
                            <p>Stock: {selectedProduct.availableQuantity}</p>
                          </div>
                        )}
                      </div>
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
                No products added yet. Choose a product above to add it to the
                sale.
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
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={creating || fields.length === 0}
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
