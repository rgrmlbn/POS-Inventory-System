import axios from "axios";
import { useState } from "react";
import { FiEye, FiEyeOff, FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { ConfirmationStep } from "../../../../shared/components/ConfirmationStep";
import { useChangePasswordMutation } from "../hooks/patch/useChangePasswordMutation";
import type { ChangePasswordFormValues } from "../types/Profile";

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

interface ProfilePasswordFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export function ProfilePasswordForm({
  onCancel,
  onSuccess,
}: ProfilePasswordFormProps) {
  const { changePassword, changingPassword } = useChangePasswordMutation();
  const [pendingPassword, setPendingPassword] =
    useState<ChangePasswordFormValues | null>(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>();

  function onSubmit(values: ChangePasswordFormValues) {
    clearErrors("root.server");
    setPendingPassword(values);
  }

  function confirmChange() {
    if (!pendingPassword) return;

    changePassword(pendingPassword, {
      onSuccess: () => {
        reset();
        onSuccess();
      },
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to change password.")
          : "Failed to change password.";
        setError("root.server", { type: "server", message });
        setPendingPassword(null);
      },
    });
  }

  if (pendingPassword) {
    return (
      <ConfirmationStep
        isSubmitting={changingPassword}
        confirmLabel="Confirm update"
        submittingLabel="Saving..."
        onBack={() => setPendingPassword(null)}
        onConfirm={confirmChange}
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
          htmlFor="profile-current-password"
        >
          Current password
        </label>
        <div className="relative">
          <input
            id="profile-current-password"
            aria-invalid={Boolean(errors.currentPassword)}
            aria-describedby={
              errors.currentPassword
                ? "profile-current-password-error"
                : undefined
            }
            type={showCurrent ? "text" : "password"}
            autoComplete="current-password"
            disabled={changingPassword}
            className={`${getInputClass(Boolean(errors.currentPassword))} pr-14 sm:pr-16`}
            {...register("currentPassword", {
              required: "Current password is required",
            })}
          />
          <button
            aria-label={showCurrent ? "Hide password" : "Show password"}
            aria-pressed={showCurrent}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition duration-150 ease-in-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed sm:right-2 sm:h-12 sm:w-12"
            disabled={changingPassword}
            onClick={() => setShowCurrent((visible) => !visible)}
            type="button"
          >
            {showCurrent ? (
              <FiEyeOff aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <FiEye aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </div>
        {errors.currentPassword && (
          <p
            id="profile-current-password-error"
            className="text-sm text-danger"
          >
            {errors.currentPassword.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="block text-xs font-medium text-foreground sm:text-sm"
          htmlFor="profile-new-password"
        >
          New password
        </label>
        <div className="relative">
          <input
            id="profile-new-password"
            aria-invalid={Boolean(errors.newPassword)}
            aria-describedby={
              errors.newPassword ? "profile-new-password-error" : undefined
            }
            type={showNew ? "text" : "password"}
            autoComplete="new-password"
            disabled={changingPassword}
            className={`${getInputClass(Boolean(errors.newPassword))} pr-14 sm:pr-16`}
            {...register("newPassword", {
              required: "New password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
              validate: (value) =>
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
                  value,
                ) ||
                "Password must include lowercase, uppercase, a number, and a special character",
            })}
          />
          <button
            aria-label={showNew ? "Hide password" : "Show password"}
            aria-pressed={showNew}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition duration-150 ease-in-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed sm:right-2 sm:h-12 sm:w-12"
            disabled={changingPassword}
            onClick={() => setShowNew((visible) => !visible)}
            type="button"
          >
            {showNew ? (
              <FiEyeOff aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <FiEye aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </div>
        {errors.newPassword && (
          <p id="profile-new-password-error" className="text-sm text-danger">
            {errors.newPassword.message}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="block text-xs font-medium text-foreground sm:text-sm"
          htmlFor="profile-confirm-password"
        >
          Confirm new password
        </label>
        <div className="relative">
          <input
            id="profile-confirm-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? "profile-confirm-password-error"
                : undefined
            }
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            disabled={changingPassword}
            className={`${getInputClass(Boolean(errors.confirmPassword))} pr-14 sm:pr-16`}
            {...register("confirmPassword", {
              required: "Please confirm your new password",
              validate: (value, values) =>
                value === values.newPassword || "Passwords do not match",
            })}
          />
          <button
            aria-label={showConfirm ? "Hide password" : "Show password"}
            aria-pressed={showConfirm}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition duration-150 ease-in-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed sm:right-2 sm:h-12 sm:w-12"
            disabled={changingPassword}
            onClick={() => setShowConfirm((visible) => !visible)}
            type="button"
          >
            {showConfirm ? (
              <FiEyeOff aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <FiEye aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p
            id="profile-confirm-password-error"
            className="text-sm text-danger"
          >
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={changingPassword}
        >
          {changingPassword ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiSave aria-hidden="true" className="h-4 w-4" />
          )}
          {changingPassword ? "Saving..." : "Change password"}
        </button>
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          onClick={onCancel}
          disabled={changingPassword}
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
