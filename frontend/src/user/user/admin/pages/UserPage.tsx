import { useState } from "react";
import { Pagination } from "../../../../shared/components/Pagination";
import { UserList } from "../components/UserList";
import { UserSearchForm } from "../components/UserSearchForm";
import { useUsersPageQuery } from "../hooks/get/useUsersPageQuery";

export function UserPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [name, setName] = useState("");
  const [fromSearch, setFromSearch] = useState(false);

  const { users, totalPages, switching, loading, error } = useUsersPageQuery(
    name,
    page,
    size,
  );

  const searching = switching && fromSearch;

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Users
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Search and manage user accounts.
        </p>
      </header>

      <section
        aria-labelledby="user-management-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="user-management-title"
                className="text-lg font-semibold text-foreground"
              >
                Manage users
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Find users by name.
              </p>
            </div>
          </div>
        </div>

        <div className="border-b border-border px-4 py-4 sm:px-6">
          <UserSearchForm
            searching={searching}
            onSearch={(searchName) => {
              setFromSearch(true);
              setName(searchName);
              setPage(0);
            }}
            onClear={() => {
              setFromSearch(false);
              setName("");
              setPage(0);
            }}
          />
        </div>

        <UserList
          users={users}
          loading={loading || switching}
          error={error}
        />

        <div className="border-t border-border px-4 py-4 sm:px-6">
          <Pagination
            page={page}
            totalPages={totalPages}
            size={size}
            onPageChange={(nextPage) => {
              setFromSearch(false);
              setPage(nextPage);
            }}
            onSizeChange={(nextSize) => {
              setFromSearch(false);
              setSize(nextSize);
              setPage(0);
            }}
          />
        </div>
      </section>
    </div>
  );
}
