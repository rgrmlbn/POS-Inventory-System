import { Outlet } from "react-router-dom";
import { PermissionAccessPage } from "../pages/PermissionAccessPage";
import { useUserPermissionQuery } from "../hooks/get/useUserPermissionQuery";
import { ThemeToggle } from "../../../shared/theme/button/ThemeToggle";

interface RequirePermissionProps {
  permission: string | string[];
}

export function RequirePermission({ permission }: RequirePermissionProps) {
  const { permissions, loading, error } = useUserPermissionQuery();
  const hasPermission = Array.isArray(permission)
    ? permission.some((requiredPermission) =>
        permissions.includes(requiredPermission),
      )
    : permissions.includes(permission);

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
              Verifying your session...
            </p>
          </section>
        </main>
      </>
    );
  }

  if (error || !hasPermission) {
    return <PermissionAccessPage verificationFailed={Boolean(error)} />;
  }

  return <Outlet />;
}
