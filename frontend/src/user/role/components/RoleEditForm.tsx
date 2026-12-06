import axios from "axios";
import { useState } from "react";
import { FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { useUpdateRoleMutation } from "../hooks/patch/useUpdateRoleMutation";
import type { Role, RoleFormValues } from "../types/Role";

interface RoleEditFormProps {
  role: Role;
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

export function RoleEditForm({ role, onCancel, onSuccess }: RoleEditFormProps) {
  const { updateRole, updating } = useUpdateRoleMutation();
  const [pendingRole, setPendingRole] = useState<RoleFormValues | null>(null);
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm<RoleFormValues>({
    defaultValues: {
      name: role.name,
      description: role.description ?? "",
    },
  });

  function onSubmit(values: RoleFormValues) {
    clearErrors("root.server");
    setPendingRole({
      name: values.name.trim(),
      description: values.description.trim(),
    });
  }

  function confirmUpdate() {
    if (!pendingRole) return;

    updateRole(
      { id: role.id, request: pendingRole },
      {
        onSuccess,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update role.")
            : "Failed to update role.";
          setError("root.server", { type: "server", message });
          setPendingRole(null);
        },
      },
    );
  }

  if (pendingRole) {
    return (
      <ConfirmationStep
        isSubmitting={updating}
        confirmLabel="Confirm update"
        submittingLabel="Saving..."
        onBack={() => setPendingRole(null)}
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
          htmlFor={`role-edit-name-${role.id}`}
        >
          Role
        </label>
        <input
          id={`role-edit-name-${role.id}`}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? `role-edit-name-error-${role.id}` : undefined
          }
          type="text"
          disabled={updating}
          className={getInputClass(Boolean(errors.name))}
          {...register("name", {
            required: "Role name is required",
            minLength: { value: 2, message: "Minimum 2 characters" },
            maxLength: { value: 50, message: "Maximum 50 characters" },
            pattern: {
              value: /^[A-Za-z][A-Za-z0-9_ ]*$/,
              message:
                "Start with a letter; use only letters, numbers, spaces, and underscores",
            },
          })}
        />
        {errors.name && (
          <p
            id={`role-edit-name-error-${role.id}`}
            className="mt-2 text-sm text-danger"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="block text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`role-edit-description-${role.id}`}
        >
          Description
        </label>
        <textarea
          id={`role-edit-description-${role.id}`}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? `role-edit-description-error-${role.id}`
              : undefined
          }
          disabled={updating}
          className={`${getInputClass(Boolean(errors.description))} min-h-24 resize-y`}
          {...register("description", {
            maxLength: { value: 255, message: "Maximum 255 characters" },
          })}
        />
        {errors.description && (
          <p
            id={`role-edit-description-error-${role.id}`}
            className="mt-2 text-sm text-danger"
          >
            {errors.description.message}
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
          {updating ? "Saving..." : "Review changes"}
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
