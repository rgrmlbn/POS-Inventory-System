import { useState } from "react";
import { Pagination } from "../../../shared/components/Pagination";
import { PermissionList } from "../components/PermissionList";
import { PermissionSearchForm } from "../components/PermissionSearchForm";
import { usePermissionsPageQuery } from "../hooks/get/usePermissionsPageQuery";

export function PermissionsPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [permissionName, setPermissionName] = useState("");
  const [fromSearch, setFromSearch] = useState(false);
  const { permissions, totalPages, loading, switching, error } = usePermissionsPageQuery(
    permissionName,
    page,
    size,
  );

  const searching = switching && fromSearch;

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
        aria-labelledby="permission-management-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <h2
            id="permission-management-title"
            className="text-lg font-semibold text-foreground"
          >
            Manage permissions
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Find permissions available for role assignments.
          </p>
        </div>

        <div className="border-b border-border px-4 py-4 sm:px-6">
          <PermissionSearchForm
            searching={searching}
            onSearch={(name) => {
              setFromSearch(true);
              setPermissionName(name);
              setPage(0);
            }}
            onClear={() => {
              setFromSearch(false);
              setPermissionName("");
              setPage(0);
            }}
          />
        </div>

        <PermissionList
          permissions={permissions}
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
