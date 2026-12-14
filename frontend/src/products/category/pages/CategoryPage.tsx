import axios from "axios";
import { useState } from "react";
import { FiCheck, FiLoader, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { useCategoriesPageQuery } from "../hooks/get/useCategoriesPageQuery";
import { useDeleteCategoryMutation } from "../hooks/delete/useDeleteCategoryMutation";
import { Pagination } from "../../../shared/components/Pagination";
import { CategoryList } from "../components/CategoryList";
import { CategorySearchForm } from "../components/CategorySearchForm";
import { CategoryCreateForm } from "../components/CategoryCreateForm";
import { CategoryEditForm } from "../components/CategoryEditForm";
import { Modal } from "../../../shared/components/Modal";
import type { Category } from "../types/Category";
import { useUserPermissionQuery } from "../../../user/permission/hooks/get/useUserPermissionQuery";

export function CategoryPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [categoryName, setCategoryName] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { deleteCategory, deleting } = useDeleteCategoryMutation();
  const [fromSearch, setFromSearch] = useState(false);

  const { categories, totalPages, loading, switching, error } =
    useCategoriesPageQuery(categoryName, page, size);

  const { permissions } = useUserPermissionQuery();
  const canCreateCategory = permissions.includes("CATEGORY_CREATE");
  const canEditCategory = permissions.includes("CATEGORY_UPDATE");
  const canDeleteCategory = permissions.includes("CATEGORY_DELETE");

  const searching = switching && fromSearch;

  function confirmDelete() {
    if (!deleteTarget) return;

    const { id } = deleteTarget;
    deleteCategory(id, {
      onSuccess: () => {
        setDeleteTarget(null);
        setDeleteError(null);
        setSuccessMessage("Category deleted successfully.");
      },
      onError: (mutationError) => {
        const message = axios.isAxiosError(mutationError)
          ? (mutationError.response?.data?.message ??
            "Failed to delete category.")
          : "Failed to delete category.";

        setDeleteError(message);
      },
    });
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Categories
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Create, search, and manage your product categories.
        </p>
      </header>

      <section
        aria-labelledby="category-management-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="category-management-title"
                className="text-lg font-semibold text-foreground"
              >
                Manage categories
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Add a category or find one by category.
              </p>
            </div>
            {canCreateCategory && (
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto sm:text-sm"
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <FiPlus aria-hidden="true" className="h-4 w-4" />
                Add category
              </button>
            )}
          </div>
        </div>

        <div className="border-b border-border px-4 py-4 sm:px-6">
          <CategorySearchForm
            searching={searching}
            onSearch={(name) => {
              setFromSearch(true);
              setCategoryName(name);
              setPage(0);
            }}
            onClear={() => {
              setFromSearch(true);
              setCategoryName("");
              setPage(0);
            }}
          />
        </div>

        <CategoryList
          categories={categories}
          loading={loading || switching}
          error={error}
          onEdit={setEditingCategory}
          canEditCategory={canEditCategory}
          canDeleteCategory={canDeleteCategory}
          onDelete={(category) => {
            setDeleteError(null);
            setDeleteTarget(category);
          }}
        />

        <div className="border-t border-border px-4 py-4 sm:px-6">
          <Pagination
            page={page}
            totalPages={totalPages}
            size={size}
            onPageChange={(nextPage) => {
              setFromSearch(false);
              setPage(nextPage);
            }}
            onSizeChange={(nextSize) => {
              setFromSearch(false);
              setSize(nextSize);
              setPage(0);
            }}
          />
        </div>
      </section>

      {isCreateModalOpen && (
        <Modal title="Add category" onClose={() => setIsCreateModalOpen(false)}>
          <CategoryCreateForm
            onCancel={() => setIsCreateModalOpen(false)}
            onSuccess={() => {
              setIsCreateModalOpen(false);
              setSuccessMessage("Category created successfully.");
            }}
          />
        </Modal>
      )}

      {editingCategory && (
        <Modal title="Edit category" onClose={() => setEditingCategory(null)}>
          <CategoryEditForm
            key={editingCategory.id}
            category={editingCategory}
            onCancel={() => setEditingCategory(null)}
            onSuccess={() => {
              setEditingCategory(null);
              setSuccessMessage("Category updated successfully.");
            }}
          />
        </Modal>
      )}

      {deleteTarget && (
        <Modal
          title="Confirm deletion"
          onClose={() => {
            if (!deleting) {
              setDeleteTarget(null);
              setDeleteError(null);
            }
          }}
        >
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-6 text-muted">
              Are you sure you want to delete{" "}
              <strong className="break-words font-semibold text-foreground">
                {deleteTarget.categoryName}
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
                  setDeleteTarget(null);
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
        <Modal title="Success" onClose={() => setSuccessMessage(null)}>
          <div className="flex flex-col gap-5">
            <p
              className="flex items-center gap-3 text-sm leading-6 text-foreground"
              role="status"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"
              >
                <FiCheck className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">{successMessage}</span>
            </p>
            <div className="flex justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto sm:text-sm"
                type="button"
                onClick={() => setSuccessMessage(null)}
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
