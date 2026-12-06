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
      <th
        className="break-words px-3 py-4 text-sm font-medium text-foreground sm:px-6"
        scope="row"
      >
        {role.name}
      </th>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        {role.description || "No description"}
      </td>
      <td className="whitespace-nowrap px-3 py-4 sm:px-6">
        <div className="flex items-center justify-end gap-2">
          <Link
            aria-label={`View role details for ${role.name}`}
            className="inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-sm font-medium text-brand transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            to={`/roles/${role.id}`}
            title="View Role Details"
          >
            <FiEye aria-hidden="true" />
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
