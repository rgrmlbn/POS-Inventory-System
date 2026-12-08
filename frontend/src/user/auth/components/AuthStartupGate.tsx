import { useEffect, useState, type ReactNode } from "react";
import { FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { AuthService } from "../services/AuthService";
import { useAuthStartupMutation } from "../hooks/post/useAuthStartupMutation";
import { ThemeToggle } from "../../../shared/theme/button/ThemeToggle";

type AuthStartupGateProps = {
  children: ReactNode;
};

export function AuthStartupGate({ children }: AuthStartupGateProps) {
  const { initializeSession, loading, error } = useAuthStartupMutation();
  const [continueToLogin, setContinueToLogin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    initializeSession();
  }, [initializeSession]);

  if (continueToLogin) {
    return children;
  }

  if (loading) {
    return (
      <>
        <div className="fixed right-3 top-3 z-50 sm:right-4 sm:top-4">
          <ThemeToggle />
        </div>
        <main className="flex min-h-dvh w-full items-center justify-center bg-page px-5 py-8 text-foreground sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <section
            aria-live="polite"
            className="min-w-0 w-full max-w-md text-center"
            role="status"
          >
            <p className="text-sm leading-6 text-muted sm:text-base">
              Checking your session...
            </p>
          </section>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <div className="fixed right-3 top-3 z-50 sm:right-4 sm:top-4">
          <ThemeToggle />
        </div>
        <main className="flex min-h-dvh w-full items-center justify-center bg-page px-5 py-8 text-foreground sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <section
            aria-labelledby="session-error-title"
            className="min-w-0 w-full max-w-md text-center"
          >
            <h1
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl"
              id="session-error-title"
            >
              Could not verify your session
            </h1>
            <p className="mt-2 text-xs leading-6 text-muted sm:text-sm">
              Try again, or return to login.
            </p>
            <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-on-brand transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:min-h-12 sm:w-auto sm:text-sm"
                onClick={() => initializeSession()}
                type="button"
              >
                <FiRefreshCw
                  aria-hidden="true"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                />
                Try again
              </button>
              <button
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-foreground transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:min-h-12 sm:w-auto sm:text-sm"
                onClick={() => {
                  AuthService.clearTokens();
                  setContinueToLogin(true);
                  navigate("/", { replace: true });
                }}
                type="button"
              >
                <FiArrowLeft
                  aria-hidden="true"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                />
                Back to login
              </button>
            </div>
          </section>
        </main>
      </>
    );
  }

  return children;
}
