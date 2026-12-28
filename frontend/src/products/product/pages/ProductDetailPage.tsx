import axios from "axios";
import { useState } from "react";
import {
  FiCheck,
  FiEdit2,
  FiImage,
  FiLoader,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { ProductDeleteButton } from "../button/ProductDeleteButton";
import { ProductBarcode } from "../components/ProductBarcode";
import { ProductEditForm } from "../components/ProductEditForm";
import { Modal } from "../../../shared/components/Modal";
import { useProductQuery } from "../hooks/get/useProductQuery";
import { useDeleteProductMutation } from "../hooks/delete/useDeleteProductMutation";
import { useUserPermissionQuery } from "../../../user/permission/hooks/get/useUserPermissionQuery";

interface ProductDetailItemProps {
  label: string;
  value: string | number;
}

function ProductDetailItem({ label, value }: ProductDetailItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </dd>
    </div>
  );
}

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { product, loading, error } = useProductQuery(Number(id));
  const { permissions } = useUserPermissionQuery();
  const { deleteProduct, deleting } = useDeleteProductMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [returnToProducts, setReturnToProducts] = useState(false);
  const canUpdateProduct = permissions.includes("PRODUCT_UPDATE");
  const canDeleteProduct = permissions.includes("PRODUCT_DELETE");

  function confirmDelete() {
    if (!product) return;

    deleteProduct(product.id, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        setDeleteError(null);
        setReturnToProducts(true);
        setSuccessMessage("Product deleted successfully.");
      },
      onError: (mutationError) => {
        const message = axios.isAxiosError(mutationError)
          ? (mutationError.response?.data?.message ??
            "Failed to delete product.")
          : "Failed to delete product.";

        setDeleteError(message);
      },
    });
  }

  function closeSuccessModal() {
    setSuccessMessage(null);
    if (returnToProducts) navigate("/products");
  }

  if (loading && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading product...
      </p>
    );
  }

  if (error && !successMessage) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load product.
      </p>
    );
  }

  if (!product && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Product not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {product && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="grid gap-5 p-4 sm:gap-6 sm:p-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:p-8">
            <div className="flex min-h-56 items-center justify-center rounded-xl bg-page p-4 sm:min-h-72">
              {product.imageUrl ? (
                <img
                  className="max-h-72 w-full rounded-lg object-contain"
                  src={product.imageUrl}
                  alt={product.productName}
                />
              ) : (
                <FiImage aria-hidden="true" className="h-16 w-16 text-muted" />
              )}
            </div>

            <div className="min-w-0">
              <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                    Product details
                  </p>
                  <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {product.productName}
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand uppercase">
                      {product.categoryName}
                    </span>
                  </p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  {canUpdateProduct && (
                    <button
                      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                      type="button"
                      onClick={() => setIsEditing(true)}
                    >
                      <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                      Edit
                    </button>
                  )}

                  {canDeleteProduct && (
                    <ProductDeleteButton
                      productName={product.productName}
                      onDelete={() => {
                        setDeleteError(null);
                        setIsDeleteModalOpen(true);
                      }}
                    />
                  )}
                </div>
              </header>

              <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <ProductDetailItem label="SKU" value={product.sku} />
                <ProductBarcode value={product.barcode} />
                <ProductDetailItem
                  label="Cost price"
                  value={product.costPrice}
                />
                <ProductDetailItem
                  label="Selling price"
                  value={product.sellingPrice}
                />
                <ProductDetailItem
                  label="Reorder level"
                  value={product.reorderLevel}
                />
                <ProductDetailItem
                  label="Available quantity"
                  value={product.availableQuantity}
                />
              </dl>
            </div>
          </div>
        </section>
      )}

      {isEditing && product && (
        <Modal title="Edit product" onClose={() => setIsEditing(false)}>
          <ProductEditForm
            key={product.id}
            product={product}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => {
              setIsEditing(false);
              setSuccessMessage("Product updated successfully.");
            }}
          />
        </Modal>
      )}

      {isDeleteModalOpen && product && (
        <Modal
          title="Confirm deletion"
          onClose={() => {
            if (!deleting) {
              setIsDeleteModalOpen(false);
              setDeleteError(null);
            }
          }}
        >
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-6 text-muted">
              Are you sure you want to delete{" "}
              <strong className="break-words font-semibold text-foreground">
                {product.productName}
              </strong>
              ? This action cannot be undone.
            </p>
            {deleteError && (
              <p
                className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
                role="alert"
              >
                {deleteError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                type="button"
                disabled={deleting}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeleteError(null);
                }}
              >
                <FiX aria-hidden="true" className="h-4 w-4" />
                Cancel
              </button>
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-danger px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition duration-150 ease-in-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? (
                  <FiLoader
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <FiTrash2 aria-hidden="true" className="h-4 w-4" />
                )}
                {deleting ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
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
