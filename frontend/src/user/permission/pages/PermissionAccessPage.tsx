import { FiHome } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "../../../shared/theme/button/ThemeToggle";

interface PermissionAccessPageProps {
  verificationFailed?: boolean;
}

export function PermissionAccessPage({
  verificationFailed = false,
}: PermissionAccessPageProps) {
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed right-3 top-3 z-50 sm:right-4 sm:top-4">
        <ThemeToggle />
      </div>
      <main className="flex min-h-dvh w-full items-center justify-center bg-page px-5 py-8 text-foreground sm:px-10 sm:py-10 lg:px-12 lg:py-12">
        <section
          aria-labelledby="permission-error-title"
          className="min-w-0 w-full max-w-md text-center"
        >
          <h1
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl"
            id="permission-error-title"
          >
            {verificationFailed
              ? "Could not verify your access to this page."
              : "You do not have permission to access this page."}
          </h1>
          <p className="mt-2 text-xs leading-6 text-muted sm:text-sm">
            Go back home to continue.
          </p>
          <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-on-brand transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:min-h-12 sm:w-auto sm:text-sm"
              onClick={() => navigate("/dashboard", { replace: true })}
              type="button"
            >
              <FiHome aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
              Back to home
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
