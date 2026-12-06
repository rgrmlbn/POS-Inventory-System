import axios from "axios";
import { useState } from "react";
import { FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { ConfirmationStep } from "../../../../shared/components/ConfirmationStep";
import { useUpdateUserMutation } from "../hooks/patch/useUpdateUserMutation";
import type { User, UserFormValues } from "../../types/User";

interface UserEditFormProps {
  user: User;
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

export function UserEditForm({
  user,
  onCancel,
  onSuccess,
}: UserEditFormProps) {
  const { updateUser, updating } = useUpdateUserMutation();
  const [pendingUser, setPendingUser] = useState<UserFormValues | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<UserFormValues>({
    defaultValues: { name: user.name, email: user.email },
  });

  function onSubmit(values: UserFormValues) {
    clearErrors("root.server");
    setPendingUser({
      name: values.name.trim(),
      email: values.email.trim(),
    });
  }

  function confirmUpdate() {
    if (!pendingUser) return;

    updateUser(
      {
        id: user.id,
        request: pendingUser,
      },
      {
        onSuccess,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update user.")
            : "Failed to update user.";

          setError("root.server", { type: "server", message });
          setPendingUser(null);
        },
      },
    );
  }

  if (pendingUser) {
    return (
      <ConfirmationStep
        isSubmitting={updating}
        confirmLabel="Confirm update"
        submittingLabel="Saving..."
        onBack={() => setPendingUser(null)}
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
          htmlFor={`user-edit-name-${user.id}`}
        >
          Name
        </label>
        <input
          id={`user-edit-name-${user.id}`}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? `user-edit-name-error-${user.id}` : undefined
          }
          type="text"
          disabled={updating}
          className={getInputClass(Boolean(errors.name))}
          {...register("name", {
            required: "Name is required",
            validate: (value) =>
              value.trim().length >= 5 || "Name must be at least 5 characters",
            maxLength: { value: 50, message: "Maximum 50 characters" },
          })}
        />
        {errors.name && (
          <p
            id={`user-edit-name-error-${user.id}`}
            className="mt-2 text-sm text-danger"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="block text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`user-edit-email-${user.id}`}
        >
          Email
        </label>
        <input
          id={`user-edit-email-${user.id}`}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={
            errors.email ? `user-edit-email-error-${user.id}` : undefined
          }
          type="email"
          disabled={updating}
          className={getInputClass(Boolean(errors.email))}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Provide a valid email address",
            },
          })}
        />
        {errors.email && (
          <p
            id={`user-edit-email-error-${user.id}`}
            className="mt-2 text-sm text-danger"
          >
            {errors.email.message}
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
