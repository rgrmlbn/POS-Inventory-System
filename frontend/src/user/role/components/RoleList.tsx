import { FiEye } from "react-icons/fi";
import { Link } from "react-router-dom";
import type { Role } from "../types/Role";

interface RoleListProps {
  roles: Role[];
  loading: boolean;
  error: unknown;
}

interface RoleItemProps {
  role: Role;
}

function RoleItem({ role }: RoleItemProps) {
  return (
    <tr className="border-t border-border transition hover:bg-page/70">
      <td className="px-3 py-4 sm:px-6" scope="row">
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
          {role.name}
        </span>
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        {role.description || "No description"}
      </td>
      <td className="whitespace-nowrap px-3 py-4 sm:px-6">
        <div className="flex items-center justify-end gap-2">
          <Link
            aria-label={`View role details for ${role.name}`}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            to={`/roles/${role.id}`}
            title="View role details"
          >
            <FiEye aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}

export function RoleList({ roles, loading, error }: RoleListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[42rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="w-56 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Role
            </th>
            <th
              className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Description
            </th>
            <th
              className="w-28 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={3}
                role="status"
              >
                Loading roles...
              </td>
            </tr>
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                colSpan={3}
                role="alert"
              >
                Failed to load roles.
              </td>
            </tr>
          )}
          {!loading && !error && roles.length === 0 && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={3}
              >
                No roles found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            roles.map((role) => <RoleItem key={role.id} role={role} />)}
        </tbody>
      </table>
    </div>
  );
}
