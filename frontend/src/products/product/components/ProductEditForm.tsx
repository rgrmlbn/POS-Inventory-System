import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiCheck, FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useCategoriesQuery } from "../../category/hooks/get/useCategoriesQuery";
import { useUpdateProductMutation } from "../hooks/patch/useUpdateProductMutation";
import type { Product, ProductCreateFormValues } from "../types/Product";

interface ProductEditFormProps {
  product: Product;
  onCancel: () => void;
  onSuccess: (productName: string) => void;
}

const imageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
type PendingProductUpdate = ProductCreateFormValues & { image?: File };

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function ProductEditForm({
  product,
  onCancel,
  onSuccess,
}: ProductEditFormProps) {
  const { updateProduct, updating } = useUpdateProductMutation();
  const [selectedImage, setSelectedImage] = useState<File | undefined>();
  const [imagePreview, setImagePreview] = useState<string>();
  const imagePreviewRef = useRef<string | null>(null);
  const [pendingProduct, setPendingProduct] =
    useState<PendingProductUpdate | null>(null);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useCategoriesQuery();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ProductCreateFormValues>({
    defaultValues: {
      productName: product.productName,
      sku: product.sku,
      barcode: product.barcode,
      categoryId: product.categoryId,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      reorderLevel: product.reorderLevel,
    },
  });

  useEffect(() => {
    return () => {
      if (imagePreviewRef.current) {
        URL.revokeObjectURL(imagePreviewRef.current);
      }
    };
  }, []);

  function onSubmit(values: ProductCreateFormValues) {
    clearErrors("root.server");

    if (selectedImage && selectedImage.size > 5 * 1024 * 1024) {
      setError("root.server", {
        type: "validate",
        message: "Image must be 5 MB or smaller.",
      });
      return;
    }

    if (selectedImage && !imageTypes.includes(selectedImage.type)) {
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
      ...(selectedImage ? { image: selectedImage } : {}),
    });
  }

  function confirmUpdate() {
    if (!pendingProduct) return;

    updateProduct(
      { id: product.id, request: pendingProduct },
      {
        onSuccess: () => onSuccess(pendingProduct.productName),
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update product.")
            : "Failed to update product.";

          setError("root.server", { type: "server", message });
          setPendingProduct(null);
        },
      },
    );
  }

  if (pendingProduct) {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted">
          Save changes to{" "}
          <strong className="break-words font-semibold text-foreground">
            {product.productName}
          </strong>
          ?
        </p>
        <p className="break-words text-xs text-muted sm:text-sm">
          {pendingProduct.image
            ? `New image: ${pendingProduct.image.name}`
            : "The current image will be kept."}
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={updating}
            onClick={() => setPendingProduct(null)}
          >
            <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back
          </button>
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={updating}
            onClick={confirmUpdate}
          >
            {updating ? (
              <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <FiCheck aria-hidden="true" className="h-4 w-4" />
            )}
            {updating ? "Saving..." : "Confirm update"}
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
          htmlFor={`product-edit-name-${product.id}`}
        >
          Product name
        </label>
        <input
          id={`product-edit-name-${product.id}`}
          aria-invalid={Boolean(errors.productName)}
          aria-describedby={
            errors.productName
              ? `product-edit-name-error-${product.id}`
              : undefined
          }
          placeholder="Enter product name"
          type="text"
          disabled={updating}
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
          <p
            id={`product-edit-name-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.productName.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-sku-${product.id}`}
        >
          SKU
        </label>
        <input
          id={`product-edit-sku-${product.id}`}
          aria-invalid={Boolean(errors.sku)}
          aria-describedby={
            errors.sku ? `product-edit-sku-error-${product.id}` : undefined
          }
          placeholder="Enter SKU"
          type="text"
          disabled={updating}
          className={getInputClass(Boolean(errors.sku))}
          {...register("sku", {
            required: "SKU is required",
            validate: (value) =>
              value.trim().length >= 3 || "SKU must be at least 3 characters",
            maxLength: { value: 50, message: "Maximum 50 characters" },
          })}
        />
        {errors.sku && (
          <p
            id={`product-edit-sku-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.sku.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-barcode-${product.id}`}
        >
          Barcode
        </label>
        <input
          id={`product-edit-barcode-${product.id}`}
          aria-invalid={Boolean(errors.barcode)}
          aria-describedby={
            errors.barcode
              ? `product-edit-barcode-error-${product.id}`
              : undefined
          }
          placeholder="Enter barcode"
          type="text"
          disabled={updating}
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
          <p
            id={`product-edit-barcode-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.barcode.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-category-${product.id}`}
        >
          Category
        </label>
        <select
          id={`product-edit-category-${product.id}`}
          aria-invalid={Boolean(errors.categoryId)}
          aria-describedby={
            errors.categoryId
              ? `product-edit-category-error-${product.id}`
              : undefined
          }
          disabled={updating || categoriesLoading || Boolean(categoriesError)}
          className={getInputClass(Boolean(errors.categoryId))}
          {...register("categoryId", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value > 0) ||
              "A category is required",
          })}
        >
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
          <p
            id={`product-edit-category-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.categoryId.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-cost-${product.id}`}
        >
          Cost price
        </label>
        <input
          id={`product-edit-cost-${product.id}`}
          aria-invalid={Boolean(errors.costPrice)}
          aria-describedby={
            errors.costPrice
              ? `product-edit-cost-error-${product.id}`
              : undefined
          }
          type="number"
          min="0"
          step="0.01"
          disabled={updating}
          className={getInputClass(Boolean(errors.costPrice))}
          {...register("costPrice", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isFinite(value) && value >= 0) ||
              "Enter a valid non-negative cost price",
          })}
        />
        {errors.costPrice && (
          <p
            id={`product-edit-cost-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.costPrice.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-selling-${product.id}`}
        >
          Selling price
        </label>
        <input
          id={`product-edit-selling-${product.id}`}
          aria-invalid={Boolean(errors.sellingPrice)}
          aria-describedby={
            errors.sellingPrice
              ? `product-edit-selling-error-${product.id}`
              : undefined
          }
          type="number"
          min="0"
          step="0.01"
          disabled={updating}
          className={getInputClass(Boolean(errors.sellingPrice))}
          {...register("sellingPrice", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isFinite(value) && value >= 0) ||
              "Enter a valid non-negative selling price",
          })}
        />
        {errors.sellingPrice && (
          <p
            id={`product-edit-selling-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.sellingPrice.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-reorder-${product.id}`}
        >
          Reorder level
        </label>
        <input
          id={`product-edit-reorder-${product.id}`}
          aria-invalid={Boolean(errors.reorderLevel)}
          aria-describedby={
            errors.reorderLevel
              ? `product-edit-reorder-error-${product.id}`
              : undefined
          }
          type="number"
          min="0"
          step="1"
          disabled={updating}
          className={getInputClass(Boolean(errors.reorderLevel))}
          {...register("reorderLevel", {
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value >= 0) ||
              "Reorder level must be a non-negative whole number",
          })}
        />
        {errors.reorderLevel && (
          <p
            id={`product-edit-reorder-error-${product.id}`}
            className="text-sm text-danger"
          >
            {errors.reorderLevel.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`product-edit-image-${product.id}`}
        >
          Product image
        </label>
        {(imagePreview || product.imageUrl) && (
          <img
            className="h-28 w-28 rounded-lg border border-border object-cover sm:h-32 sm:w-32"
            src={imagePreview ?? product.imageUrl ?? ""}
            alt={product.productName}
          />
        )}
        <input
          id={`product-edit-image-${product.id}`}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={updating}
          aria-describedby={`product-edit-image-help-${product.id}`}
          className="min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none transition duration-150 ease-in-out file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand focus:border-brand focus:ring-4 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:text-sm"
          onChange={(event) => {
            const [file] = event.target.files ?? [];
            if (imagePreviewRef.current) {
              URL.revokeObjectURL(imagePreviewRef.current);
            }

            imagePreviewRef.current = file ? URL.createObjectURL(file) : null;
            setImagePreview(imagePreviewRef.current ?? undefined);
            setSelectedImage(file);
            clearErrors("root.server");
          }}
        />
        <p
          id={`product-edit-image-help-${product.id}`}
          className="text-xs leading-5 text-muted"
        >
          Optional. JPEG, PNG, GIF, or WebP; maximum 5 MB.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={updating}
        >
          {updating ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiSave aria-hidden="true" className="h-4 w-4" />
          )}
          {updating ? "Saving..." : "Save"}
        </button>
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          onClick={onCancel}
          disabled={updating}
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
