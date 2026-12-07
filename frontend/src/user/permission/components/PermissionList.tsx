import type { Permission } from "../types/Permission";

interface PermissionListProps {
  permissions: Permission[];
  loading: boolean;
  error: unknown;
}

export function PermissionList({
  permissions,
  loading,
  error,
}: PermissionListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[24rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Permission
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                role="status"
              >
                Loading permissions...
              </td>
            </tr>
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                role="alert"
              >
                Failed to load permissions.
              </td>
            </tr>
          )}
          {!loading && !error && permissions.length === 0 && (
            <tr className="border-t border-border">
              <td className="px-4 py-8 text-center text-sm text-muted sm:px-6">
                No permissions found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            permissions.map((permission) => (
              <tr
                key={permission.id}
                className="border-t border-border transition hover:bg-page/70"
              >
                <th className="px-3 py-4 sm:px-6" scope="row">
                  <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
                    {(permission.name).split("_").map((w) => w.charAt(0) + w.slice(1)).join(" ")}
                  </span>
                </th>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
