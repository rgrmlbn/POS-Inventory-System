import axios from "axios";
import { useState } from "react";
import { FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { ConfirmationStep } from "../../../shared/components/ConfirmationStep";
import { usePermissionsQuery } from "../../permission/hooks/get/usePermissionsQuery";
import { useSetRolePermissionsMutation } from "../hooks/put/useSetRolePermissionsMutation";
import type {
  RoleDetailed,
  RolePermissionsFormValues,
} from "../types/Role";

interface RolePermissionsFormProps {
  role: RoleDetailed;
  onCancel: () => void;
  onSuccess: () => void;
}

export function RolePermissionsForm({
  role,
  onCancel,
  onSuccess,
}: RolePermissionsFormProps) {
  const { setRolePermissions, updating } = useSetRolePermissionsMutation();
  const { permissions, loading, error } = usePermissionsQuery();
  const [pendingPermissions, setPendingPermissions] =
    useState<RolePermissionsFormValues | null>(null);
    
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm<RolePermissionsFormValues>({
    defaultValues: { permissions: role.permissions },
  });

  function onSubmit(values: RolePermissionsFormValues) {
    clearErrors("root.server");
    setPendingPermissions(values);
  }

  function confirmUpdate() {
    if (!pendingPermissions) return;

    setRolePermissions(
      { id: role.id, request: pendingPermissions },
      {
        onSuccess,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ??
              "Failed to update role permissions.")
            : "Failed to update role permissions.";

          setError("root.server", { type: "server", message });
          setPendingPermissions(null);
        },
      },
    );
  }

  if (pendingPermissions) {
    return (
      <ConfirmationStep
        isSubmitting={updating}
        confirmLabel="Confirm update"
        submittingLabel="Saving..."
        onBack={() => setPendingPermissions(null)}
        onConfirm={confirmUpdate}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex w-full flex-col gap-4 sm:gap-5">
        <p className="text-sm text-muted" role="status">
          Loading permissions...
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            onClick={onCancel}
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex w-full flex-col gap-4 sm:gap-5">
        <p
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          Failed to load permissions.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            onClick={onCancel}
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
            Cancel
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
      <fieldset
        className="flex min-w-0 flex-col gap-2"
        disabled={updating}
        aria-describedby={
          errors.root?.server
            ? `role-permissions-error-${role.id}`
            : undefined
        }
      >
        <legend className="block text-xs font-medium text-foreground sm:text-sm">
          Permissions
        </legend>
        <p className="text-sm leading-6 text-muted">
          Select permissions for {role.name}.
        </p>
        {permissions.length === 0 ? (
          <p className="rounded-lg border border-border bg-page/50 px-4 py-3 text-sm text-muted">
            No permissions are available.
          </p>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {permissions.map((permission) => {
              const inputId = `role-${role.id}-permission-${permission.id}`;

              return (
                <label
                  key={permission.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs text-foreground transition duration-150 ease-in-out hover:border-brand/50 sm:min-h-12 sm:py-3 sm:text-sm"
                  htmlFor={inputId}
                >
                  <input
                    id={inputId}
                    className="h-4 w-4 shrink-0 accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    type="checkbox"
                    value={permission.name}
                    {...register("permissions")}
                  />
                  <span className="break-words">{permission.name}</span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={updating || permissions.length === 0}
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
          id={`role-permissions-error-${role.id}`}
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
