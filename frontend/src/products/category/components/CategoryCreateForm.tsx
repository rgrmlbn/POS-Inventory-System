// components/CategoryCreateForm.tsx
import axios from "axios";
import { useState } from "react";
import { FiArrowLeft, FiCheck, FiLoader, FiPlus, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useCreateCategoryMutation } from "../hooks/post/useCreateCategoryMutation";
import type { CategoryCreateRequest } from "../types/Category";

interface CategoryCreateFormProps {
  onCancel: () => void;
  onSuccess: (categoryName: string) => void;
}

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function CategoryCreateForm({
  onCancel,
  onSuccess,
}: CategoryCreateFormProps) {
  const { createCategory, creating } = useCreateCategoryMutation();
  const [pendingCategoryName, setPendingCategoryName] = useState<string | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm<CategoryCreateRequest>({
    defaultValues: { categoryName: "" },
  });

  function onSubmit(values: CategoryCreateRequest) {
    clearErrors("root.server");
    setPendingCategoryName(values.categoryName.trim());
  }

  function confirmCreate() {
    if (pendingCategoryName === null) return;

    const categoryName = pendingCategoryName;
    createCategory(
      { categoryName },
      {
        onSuccess: () => {
          reset();
          onSuccess(categoryName);
        },
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to create category.")
            : "Failed to create category.";

          setError("root.server", { type: "server", message });
          setPendingCategoryName(null);
        },
      },
    );
  }

  if (pendingCategoryName !== null) {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted">
          Are you sure you want to add{" "}
          <strong className="break-words font-semibold text-foreground">
            {pendingCategoryName}
          </strong>
          ?
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={creating}
            onClick={() => setPendingCategoryName(null)}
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
          htmlFor="category-create-name"
        >
          Category
        </label>
        <input
          id="category-create-name"
          aria-invalid={Boolean(errors.categoryName)}
          aria-describedby={
            errors.categoryName ? "category-create-error" : undefined
          }
          type="text"
          placeholder="Enter a category name"
          disabled={creating}
          className={getInputClass(Boolean(errors.categoryName))}
          {...register("categoryName", {
            required: "Category name is required",
            validate: (value) =>
              value.trim().length > 0 || "Category name is required",
            maxLength: { value: 100, message: "Maximum 100 characters" },
          })}
        />
        {errors.categoryName && (
          <p id="category-create-error" className="text-sm text-danger">
            {errors.categoryName.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={creating}
        >
          {creating ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiPlus aria-hidden="true" className="h-4 w-4" />
          )}
          {creating ? "Adding..." : "Add category"}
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
