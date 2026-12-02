import axios from "axios";
import { useState } from "react";
import { FiEye, FiEyeOff, FiLock, FiLogIn, FiMail } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../hooks/post/useLoginMutation";
import type { LoginRequest } from "../types/Auth";

export function LoginForm() {
  const { login, loggingIn } = useLoginMutation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginRequest>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: LoginRequest) {
    login(
      { ...values, email: values.email.trim() },
      {
        onSuccess: () => navigate("/dashboard", { replace: true }),
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to sign in.")
            : "Failed to sign in.";

          setError("root.server", {
            type: "server",
            message,
          });
        },
      },
    );
  }

  return (
    <section
      aria-labelledby="login-title"
      className="flex min-w-0 items-center justify-center bg-surface px-6 pb-8 pt-14 sm:px-10 sm:pb-10 sm:pt-14 lg:px-12 lg:pb-12 lg:pt-14"
    >
      <div className="w-full max-w-md">
        <header className="mb-8">
          <h1
            id="login-title"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl"
          >
            Welcome back
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Sign in to continue to your account.
          </p>
        </header>

        <form
          className="flex flex-col gap-4 sm:gap-5"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="flex flex-col gap-2">
            <label
              className="block text-sm font-medium text-foreground"
              htmlFor="email"
            >
              Email address
            </label>
            <div className="relative">
              <FiMail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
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
                className={`w-full rounded-lg border bg-surface py-3.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page ${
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
              className="block text-sm font-medium text-foreground"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative">
              <FiLock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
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
                className={`w-full rounded-lg border bg-surface py-3.5 pl-10 pr-12 text-sm text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page ${
                  errors.password
                    ? "border-danger focus:border-danger focus:ring-danger/20"
                    : "border-border focus:border-brand focus:ring-brand/15"
                }`}
                {...register("password", { required: "Password is required" })}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted transition duration-150 ease-in-out hover:text-foreground focus:outline-none disabled:cursor-not-allowed"
                disabled={loggingIn}
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? (
                  <FiEyeOff aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <FiEye aria-hidden="true" className="h-4 w-4" />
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
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3.5 text-sm font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={loggingIn}
          >
            {loggingIn && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-on-brand/40 border-t-on-brand"
              />
            )}
            {!loggingIn && <FiLogIn aria-hidden="true" className="h-4 w-4" />}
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
      </div>
    </section>
  );
}
