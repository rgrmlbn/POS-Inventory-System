import axios from "axios";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../hooks/post/useLoginMutation";
import type { LoginRequest } from "../types/Auth";

export function LoginForm() {
  const { login, loggingIn } = useLoginMutation();
  const navigate = useNavigate();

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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label htmlFor="email">Email address</label>
        <input
          autoComplete="email"
          autoFocus
          id="email"
          placeholder="you@company.com"
          type="email"
          disabled={loggingIn}
          aria-invalid={Boolean(errors.email)}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Provide a valid email address",
            },
          })}
        />
        {errors.email && <p>{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          autoComplete="current-password"
          id="password"
          placeholder="Enter your password"
          type="password"
          disabled={loggingIn}
          aria-invalid={Boolean(errors.password)}
          {...register("password", { required: "Password is required" })}
        />
        {errors.password && <p>{errors.password.message}</p>}
      </div>

      <button type="submit" disabled={loggingIn}>
        {loggingIn ? "Signing in..." : "Sign in"}
      </button>

      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
