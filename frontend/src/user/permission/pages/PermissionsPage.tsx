import { PermissionList } from "../components/PermissionList";
import { usePermissionsQuery } from "../hooks/get/usePermissionsQuery";

export function PermissionsPage() {
  const { permissions, loading, error } = usePermissionsQuery();

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Permissions
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Browse permissions available for role assignments.
        </p>
      </header>

      <section
        aria-labelledby="permission-list-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <h2
            id="permission-list-title"
            className="text-lg font-semibold text-foreground"
          >
            Available permissions
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Permissions can be assigned to roles.
          </p>
        </div>

        <PermissionList
          permissions={permissions}
          loading={loading}
          error={error}
        />
      </section>
    </div>
  );
}
