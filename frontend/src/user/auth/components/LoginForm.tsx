import axios from "axios";
import { useState } from "react";
import { FiEye, FiEyeOff, FiLock, FiLogIn, FiMail } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../hooks/post/useLoginMutation";
import type { LoginFormValues } from "../types/Auth";

const ADMIN_EMAIL = import.meta.env.VITE_CREDENTIALS_ADMIN_EMAIL;
const ADMIN_PASSWORD = import.meta.env.VITE_CREDENTIALS_ADMIN_PASSWORD;

const MANAGER_EMAIL = import.meta.env.VITE_CREDENTIALS_MANAGER_EMAIL;
const MANAGER_PASSWORD = import.meta.env.VITE_CREDENTIALS_MANAGER_PASSWORD;

const CASHIER_EMAIL = import.meta.env.VITE_CREDENTIALS_CASHIER_EMAIL;
const CASHIER_PASSWORD = import.meta.env.VITE_CREDENTIALS_CASHIER_PASSWORD;

const demoAccounts = [
  { label: "Admin", email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  { label: "Manager", email: MANAGER_EMAIL, password: MANAGER_PASSWORD },
  { label: "Cashier", email: CASHIER_EMAIL, password: CASHIER_PASSWORD },
];

export function LoginForm() {
  const { login, loggingIn } = useLoginMutation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: LoginFormValues) {
    login(
      { ...values, email: values.email.trim() },
      {
        onSuccess: () => navigate("/dashboard", { replace: true }),
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to sign in.")
            : "Failed to sign in.";

          setError("root.server", { type: "server", message });
        },
      },
    );
  }

  function fillDemo(email: string, password: string) {
    setValue("email", email);
    setValue("password", password);
  }

  return (
    <section
      aria-labelledby="login-title"
      className="flex min-w-0 items-center justify-center bg-surface px-5 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12"
    >
      <div className="min-w-0 w-full max-w-md">
        <header className="mb-6 sm:mb-8">
          <h1
            id="login-title"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl"
          >
            Welcome back
          </h1>
          <p className="mt-2 text-xs sm:text-sm leading-6 text-muted">
            Sign in to continue to your account.
          </p>
        </header>

        <form
          className="flex w-full flex-col gap-4 sm:gap-5"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="flex flex-col gap-2">
            <label
              className="block text-xs font-medium text-foreground sm:text-sm"
              htmlFor="email"
            >
              Email address
            </label>
            <div className="relative">
              <FiMail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted sm:h-5 sm:w-5"
              />
              <input
                autoComplete="email"
                autoFocus
                id="email"
                placeholder="you@company.com"
                type="email"
                disabled={loggingIn}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`min-h-11 w-full rounded-lg border bg-surface py-2.5 pl-10 pr-3.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
                  errors.email
                    ? "border-danger focus:border-danger focus:ring-danger/20"
                    : "border-border focus:border-brand focus:ring-brand/15"
                }`}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Provide a valid email address",
                  },
                })}
              />
            </div>
            {errors.email && (
              <p id="email-error" className="text-sm text-danger">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="block text-xs font-medium text-foreground sm:text-sm"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative">
              <FiLock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted sm:h-5 sm:w-5"
              />
              <input
                autoComplete="current-password"
                id="password"
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                disabled={loggingIn}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                className={`min-h-11 w-full rounded-lg border bg-surface py-2.5 pl-10 pr-14 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:pr-16 sm:text-sm ${
                  errors.password
                    ? "border-danger focus:border-danger focus:ring-danger/20"
                    : "border-border focus:border-brand focus:ring-brand/15"
                }`}
                {...register("password", { required: "Password is required" })}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition duration-150 ease-in-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed sm:right-2 sm:h-12 sm:w-12"
                disabled={loggingIn}
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? (
                  <FiEyeOff
                    aria-hidden="true"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                  />
                ) : (
                  <FiEye aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" className="text-sm text-danger">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-3 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:min-h-12 sm:px-4 sm:py-3 sm:text-sm"
            type="submit"
            disabled={loggingIn}
          >
            {loggingIn && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-on-brand/40 border-t-on-brand sm:h-5 sm:w-5"
              />
            )}
            {!loggingIn && (
              <FiLogIn aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
            {loggingIn ? "Signing in..." : "Sign in"}
          </button>

          {errors.root?.server && (
            <p
              className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
              role="alert"
            >
              {errors.root.server.message}
            </p>
          )}
        </form>
        <div
          role="group"
          aria-labelledby="demo-accounts-label"
          className="mt-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-3" role="separator">
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
            <p id="demo-accounts-label" className="text-xs font-medium uppercase tracking-wide text-muted">
              Demo accounts
            </p>
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
            {demoAccounts.map(({ label, email, password }) => (
              <button
                key={label}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground shadow-sm transition duration-150 ease-in-out hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed sm:flex-1"
                disabled={loggingIn}
                onClick={() => fillDemo(email, password)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-muted">
            Select a role to fill in the demo credentials, then click Sign in.
          </p>
        </div>
      </div>
    </section>
  );
}
