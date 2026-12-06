import { Link } from "react-router-dom";
import { FiEye } from "react-icons/fi";
import type { User } from "../../types/User";

interface UserListProps {
  users: User[];
  loading: boolean;
  error: unknown;
}

interface UserItemProps {
  user: User;
}

function UserItem({ user }: UserItemProps) {
  return (
    <tr className="border-t border-border transition hover:bg-page/70">
      <td className="break-words px-3 py-4 text-sm font-medium text-foreground sm:px-6">
        {user.name}
      </td>
      <td className="break-words px-3 py-4 text-sm text-muted sm:px-6">
        {user.email}
      </td>
      <td className="px-3 py-4 sm:px-6">
        <div className="flex flex-wrap gap-1.5">
          {user.roles.length > 0 ? (
            user.roles.map((role) => (
              <span
                key={role}
                className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand"
              >
                {role}
              </span>
            ))
          ) : (
            <span className="text-sm text-muted">None</span>
          )}
        </div>
      </td>
      <td className="whitespace-nowrap px-3 py-4 sm:px-6">
        <div className="flex items-center justify-end gap-2">
          <Link
            aria-label={`View details for ${user.name}`}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            to={`/users/${user.id}`}
            title="View user details"
          >
            <FiEye aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}

export function UserList({ users, loading, error }: UserListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[52rem] table-fixed border-collapse text-left">
        <thead className="bg-page/70">
          <tr>
            <th
              className="w-56 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Name
            </th>
            <th
              className="w-64 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Email
            </th>
            <th
              className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6"
              scope="col"
            >
              Roles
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
                colSpan={4}
                role="status"
              >
                Loading users...
              </td>
            </tr>
          )}
          {!loading && Boolean(error) && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-danger sm:px-6"
                colSpan={4}
                role="alert"
              >
                Failed to load users.
              </td>
            </tr>
          )}
          {!loading && !error && users.length === 0 && (
            <tr className="border-t border-border">
              <td
                className="px-4 py-8 text-center text-sm text-muted sm:px-6"
                colSpan={4}
              >
                No users found.
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            users.map((user) => <UserItem key={user.id} user={user} />)}
        </tbody>
      </table>
    </div>
  );
}
