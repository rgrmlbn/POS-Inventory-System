import axios from "axios";
import { useForm } from "react-hook-form";
import { useChangePasswordMutation } from "../hooks/patch/useChangePasswordMutation";
import type { ChangePasswordRequest } from "../types/Profile";

export function ProfilePasswordForm() {
  const { changePassword, changingPassword } = useChangePasswordMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordRequest>();

  function onSubmit(values: ChangePasswordRequest) {
    changePassword(values, {
      onSuccess: () => reset(),
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to change password.")
          : "Failed to change password.";
        setError("root.server", { type: "server", message });
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label>
          Current password
          <input
            type="password"
            autoComplete="current-password"
            disabled={changingPassword}
            {...register("currentPassword", {
              required: "Current password is required",
            })}
          />
        </label>
        {errors.currentPassword && <p>{errors.currentPassword.message}</p>}
      </div>

      <div>
        <label>
          New password
          <input
            type="password"
            autoComplete="new-password"
            disabled={changingPassword}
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
        </label>
        {errors.newPassword && <p>{errors.newPassword.message}</p>}
      </div>

      <div>
        <label>
          Confirm new password
          <input
            type="password"
            autoComplete="new-password"
            disabled={changingPassword}
            {...register("confirmPassword", {
              required: "Please confirm your new password",
              validate: (value, values) =>
                value === values.newPassword || "Passwords do not match",
            })}
          />
        </label>
        {errors.confirmPassword && <p>{errors.confirmPassword.message}</p>}
      </div>

      <button type="submit" disabled={changingPassword}>
        {changingPassword ? "Changing..." : "Change password"}
      </button>
      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
