import axios from "axios";
import { useState } from "react";
import { FiArrowLeft, FiCheck, FiLoader, FiPlus, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useCategoriesQuery } from "../../category/hooks/get/useCategoriesQuery";
import { useCreateProductMutation } from "../hooks/post/useCreateProductMutation";
import type {
  ProductCreateFormValues,
  ProductCreateSubmission,
} from "../types/Product";

interface ProductCreateFormProps {
  onCancel: () => void;
  onSuccess: (productName: string) => void;
}

const imageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function ProductCreateForm({
  onCancel,
  onSuccess,
}: ProductCreateFormProps) {
  const { createProduct, creating } = useCreateProductMutation();
  const [selectedImage, setSelectedImage] = useState<File | undefined>();
  const [pendingProduct, setPendingProduct] =
    useState<ProductCreateSubmission | null>(null);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useCategoriesQuery();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ProductCreateFormValues>({
    defaultValues: {
      productName: "",
      sku: "",
      barcode: "",
      categoryId: 0,
      costPrice: 0,
      sellingPrice: 0,
      reorderLevel: 0,
    },
  });

  function onSubmit(values: ProductCreateFormValues) {
    clearErrors("root.server");

    if (!selectedImage) {
      setError("root.server", {
        type: "validate",
        message: "A product image is required.",
      });
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("root.server", {
        type: "validate",
        message: "Image must be 5 MB or smaller.",
      });
      return;
    }

    if (!imageTypes.includes(selectedImage.type)) {
      setError("root.server", {
        type: "validate",
        message: "Upload a JPEG, PNG, GIF, or WebP image.",
      });
      return;
    }

    setPendingProduct({
      ...values,
      productName: values.productName.trim(),
      sku: values.sku.trim(),
      barcode: values.barcode.trim(),
      image: selectedImage,
    });
  }

  function confirmCreate() {
    if (!pendingProduct) return;

    createProduct(pendingProduct, {
      onSuccess: () => {
        reset();
        setSelectedImage(undefined);
        onSuccess(pendingProduct.productName);
      },
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to create product.")
          : "Failed to create product.";

        setError("root.server", { type: "server", message });
        setPendingProduct(null);
      },
    });
  }

  if (pendingProduct) {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted">
          Are you sure you want to add{" "}
          <strong className="break-words font-semibold text-foreground">
            {pendingProduct.productName}
          </strong>
          ?
        </p>
        <p className="break-words text-xs text-muted sm:text-sm">
          Image: {pendingProduct.image.name}
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={creating}
            onClick={() => setPendingProduct(null)}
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
      className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-name"
        >
          Product name
        </label>
        <input
          id="product-create-name"
          aria-invalid={Boolean(errors.productName)}
          aria-describedby={
            errors.productName ? "product-create-name-error" : undefined
          }
          placeholder="Enter product name"
          type="text"
          disabled={creating}
          className={getInputClass(Boolean(errors.productName))}
          {...register("productName", {
            required: "Product name is required",
            validate: (value) =>
              value.trim().length >= 3 ||
              "Product name must be at least 3 characters",
            maxLength: { value: 100, message: "Maximum 100 characters" },
          })}
        />
        {errors.productName && (
          <p id="product-create-name-error" className="text-sm text-danger">
            {errors.productName.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-sku"
        >
          SKU
        </label>
        <input
          id="product-create-sku"
          aria-invalid={Boolean(errors.sku)}
          aria-describedby={errors.sku ? "product-create-sku-error" : undefined}
          placeholder="Enter SKU"
          type="text"
          disabled={creating}
          className={getInputClass(Boolean(errors.sku))}
          {...register("sku", {
            required: "SKU is required",
            validate: (value) =>
              value.trim().length >= 3 || "SKU must be at least 3 characters",
            maxLength: { value: 50, message: "Maximum 50 characters" },
          })}
        />
        {errors.sku && (
          <p id="product-create-sku-error" className="text-sm text-danger">
            {errors.sku.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-barcode"
        >
          Barcode
        </label>
        <input
          id="product-create-barcode"
          aria-invalid={Boolean(errors.barcode)}
          aria-describedby={
            errors.barcode ? "product-create-barcode-error" : undefined
          }
          placeholder="Enter barcode"
          type="text"
          disabled={creating}
          className={getInputClass(Boolean(errors.barcode))}
          {...register("barcode", {
            required: "Barcode is required",
            validate: (value) =>
              value.trim().length >= 3 ||
              "Barcode must be at least 3 characters",
            maxLength: { value: 100, message: "Maximum 100 characters" },
          })}
        />
        {errors.barcode && (
          <p id="product-create-barcode-error" className="text-sm text-danger">
            {errors.barcode.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-category"
        >
          Category
        </label>
        <select
          id="product-create-category"
          aria-invalid={Boolean(errors.categoryId)}
          aria-describedby={
            errors.categoryId ? "product-create-category-error" : undefined
          }
          disabled={creating || categoriesLoading || Boolean(categoriesError)}
          className={getInputClass(Boolean(errors.categoryId))}
          {...register("categoryId", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value > 0) ||
              "A category is required",
          })}
        >
          <option value={0}>Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.categoryName}
            </option>
          ))}
        </select>
        {categoriesLoading && (
          <p className="text-sm text-muted" role="status">
            Loading categories...
          </p>
        )}
        {categoriesError && (
          <p className="text-sm text-danger" role="alert">
            Failed to load categories.
          </p>
        )}
        {!categoriesLoading && !categoriesError && categories.length === 0 && (
          <p className="text-sm text-muted">Create a category first.</p>
        )}
        {errors.categoryId && (
          <p id="product-create-category-error" className="text-sm text-danger">
            {errors.categoryId.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-cost"
        >
          Cost price
        </label>
        <input
          id="product-create-cost"
          aria-invalid={Boolean(errors.costPrice)}
          aria-describedby={
            errors.costPrice ? "product-create-cost-error" : undefined
          }
          type="number"
          min="0"
          step="0.01"
          disabled={creating}
          className={getInputClass(Boolean(errors.costPrice))}
          {...register("costPrice", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isFinite(value) && value >= 0) ||
              "Enter a valid non-negative cost price",
          })}
        />
        {errors.costPrice && (
          <p id="product-create-cost-error" className="text-sm text-danger">
            {errors.costPrice.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-selling"
        >
          Selling price
        </label>
        <input
          id="product-create-selling"
          aria-invalid={Boolean(errors.sellingPrice)}
          aria-describedby={
            errors.sellingPrice ? "product-create-selling-error" : undefined
          }
          type="number"
          min="0"
          step="0.01"
          disabled={creating}
          className={getInputClass(Boolean(errors.sellingPrice))}
          {...register("sellingPrice", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isFinite(value) && value >= 0) ||
              "Enter a valid non-negative selling price",
          })}
        />
        {errors.sellingPrice && (
          <p id="product-create-selling-error" className="text-sm text-danger">
            {errors.sellingPrice.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-reorder"
        >
          Reorder level
        </label>
        <input
          id="product-create-reorder"
          aria-invalid={Boolean(errors.reorderLevel)}
          aria-describedby={
            errors.reorderLevel ? "product-create-reorder-error" : undefined
          }
          type="number"
          min="0"
          step="1"
          disabled={creating}
          className={getInputClass(Boolean(errors.reorderLevel))}
          {...register("reorderLevel", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value >= 0) ||
              "Reorder level must be a non-negative whole number",
          })}
        />
        {errors.reorderLevel && (
          <p id="product-create-reorder-error" className="text-sm text-danger">
            {errors.reorderLevel.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor="product-create-image"
        >
          Product image
        </label>
        <input
          id="product-create-image"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={creating}
          aria-describedby="product-create-image-help"
          className="min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none transition duration-150 ease-in-out file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand focus:border-brand focus:ring-4 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:text-sm"
          onChange={(event) => {
            const [file] = event.target.files ?? [];
            setSelectedImage(file);
            clearErrors("root.server");
          }}
        />
        <p
          id="product-create-image-help"
          className="text-xs leading-5 text-muted"
        >
          Required. JPEG, PNG, GIF, or WebP; maximum 5 MB.
        </p>
        {selectedImage && (
          <p className="break-words text-xs text-muted sm:text-sm">
            Selected: {selectedImage.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={
            creating ||
            categoriesLoading ||
            Boolean(categoriesError) ||
            categories.length === 0
          }
        >
          {creating ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiPlus aria-hidden="true" className="h-4 w-4" />
          )}
          {creating ? "Adding..." : "Add product"}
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
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger sm:col-span-2"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
