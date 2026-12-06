import axios from "axios";
import { useState } from "react";
import { FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { ConfirmationStep } from "../../../../shared/components/ConfirmationStep";
import { useRolesQuery } from "../../../role/hooks/get/useRolesQuery";
import type { Role } from "../../../role/types/Role";
import { useAssignUserRolesMutation } from "../hooks/put/useAssignUserRolesMutation";
import type { User } from "../../types/User";
import type { UserRoleAssignmentRequest, UserRoleFormValues } from "../types/UserRole";

interface UserRoleAssignmentFormProps {
  user: User;
  onCancel: () => void;
  onSuccess: () => void;
}



export function UserRoleAssignmentForm({
  user,
  onCancel,
  onSuccess,
}: UserRoleAssignmentFormProps) {
  const { roles, loading, error } = useRolesQuery();

  if (loading) {
    return (
      <div className="flex w-full flex-col gap-4 sm:gap-5">
        <p className="text-sm text-muted" role="status">
          Loading roles...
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
          Failed to load roles.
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
    <UserRoleSelectionForm
      user={user}
      roles={roles}
      onCancel={onCancel}
      onSuccess={onSuccess}
    />
  );
}

function UserRoleSelectionForm({
  user,
  roles,
  onCancel,
  onSuccess,
}: UserRoleAssignmentFormProps & { roles: Role[] }) {
  const { assignRoles, assigning } = useAssignUserRolesMutation();
  const [pendingRoles, setPendingRoles] =
    useState<UserRoleAssignmentRequest | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<UserRoleFormValues>({
    defaultValues: {
      roleIds: roles
        .filter((role) => user.roles.includes(role.name))
        .map((role) => String(role.id)),
    },
  });

  function onSubmit(values: UserRoleFormValues) {
    clearErrors("root.server");
    setPendingRoles({
      roleIds: (values.roleIds ?? []).map(Number),
    });
  }

  function confirmAssignment() {
    if (!pendingRoles) return;

    assignRoles(
      { id: user.id, request: pendingRoles },
      {
        onSuccess,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to assign roles.")
            : "Failed to assign roles.";
          setError("root.server", { type: "server", message });
          setPendingRoles(null);
        },
      },
    );
  }

  if (pendingRoles) {
    return (
      <ConfirmationStep
        isSubmitting={assigning}
        confirmLabel="Confirm update"
        submittingLabel="Saving..."
        onBack={() => setPendingRoles(null)}
        onConfirm={confirmAssignment}
      />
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
        disabled={assigning}
        aria-describedby={
          errors.root?.server
            ? `user-role-assignment-error-${user.id}`
            : undefined
        }
      >
        <legend className="block text-xs font-medium text-foreground sm:text-sm">
          Roles
        </legend>
        <p className="text-sm leading-6 text-muted">
          Select roles for {user.name}.
        </p>
        {roles.length === 0 ? (
          <p className="rounded-lg border border-border bg-page/50 px-4 py-3 text-sm text-muted">
            No roles are available.
          </p>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {roles.map((role) => {
              const inputId = `user-${user.id}-role-${role.id}`;

              return (
                <label
                  key={role.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs text-foreground transition duration-150 ease-in-out hover:border-brand/50 sm:min-h-12 sm:py-3 sm:text-sm"
                  htmlFor={inputId}
                >
                  <input
                    id={inputId}
                    className="h-4 w-4 shrink-0 accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    type="checkbox"
                    value={role.id}
                    {...register("roleIds")}
                  />
                  <span className="break-words">{role.name}</span>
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
          disabled={assigning || roles.length === 0}
        >
          {assigning ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiSave aria-hidden="true" className="h-4 w-4" />
          )}
          {assigning ? "Saving..." : "Save"}
        </button>
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          onClick={onCancel}
          disabled={assigning}
        >
          <FiX aria-hidden="true" className="h-4 w-4" />
          Cancel
        </button>
      </div>
      {errors.root?.server && (
        <p
          id={`user-role-assignment-error-${user.id}`}
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
