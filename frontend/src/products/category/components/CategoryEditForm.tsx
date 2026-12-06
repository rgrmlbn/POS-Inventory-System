// components/CategoryEditForm.tsx
import axios from "axios";
import { useState } from "react";
import { FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { useUpdateCategoryMutation } from "../hooks/patch/useUpdateCategoryMutation";
import type { Category, CategoryFormValues } from "../types/Category";

interface CategoryEditFormProps {
  category: Category;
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

export function CategoryEditForm({
  category,
  onCancel,
  onSuccess,
}: CategoryEditFormProps) {
  const { updateCategory, updating } = useUpdateCategoryMutation();
  const [pendingCategory, setPendingCategory] =
    useState<CategoryFormValues | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    defaultValues: { categoryName: category.categoryName },
  });

  function onSubmit(values: CategoryFormValues) {
    clearErrors("root.server");
    setPendingCategory({ categoryName: values.categoryName.trim() });
  }

  function confirmUpdate() {
    if (!pendingCategory) return;

    updateCategory(
      { id: category.id, request: pendingCategory },
      {
        onSuccess,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update category.")
            : "Failed to update category.";

          setError("root.server", { type: "server", message });
          setPendingCategory(null);
        },
      },
    );
  }

  if (pendingCategory) {
    return (
      <ConfirmationStep
        isSubmitting={updating}
        confirmLabel="Confirm update"
        submittingLabel="Saving..."
        onBack={() => setPendingCategory(null)}
        onConfirm={confirmUpdate}
      />
    );
  }

  return (
    <form
      className="flex w-full flex-col gap-4 sm:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="block text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`category-edit-name-${category.id}`}
        >
          Category
        </label>
        <input
          id={`category-edit-name-${category.id}`}
          aria-invalid={Boolean(errors.categoryName)}
          aria-describedby={
            errors.categoryName
              ? `category-edit-error-${category.id}`
              : undefined
          }
          type="text"
          placeholder="Enter a category name"
          disabled={updating}
          className={getInputClass(Boolean(errors.categoryName))}
          {...register("categoryName", {
            required: "Category name is required",
            minLength: {
              value: 3,
              message: "Category name must be at least 3 characters",
            },
            maxLength: { value: 100, message: "Maximum 100 characters" },
          })}
        />
        {errors.categoryName && (
          <p
            id={`category-edit-error-${category.id}`}
            className="mt-2 text-sm text-danger"
          >
            {errors.categoryName.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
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
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
