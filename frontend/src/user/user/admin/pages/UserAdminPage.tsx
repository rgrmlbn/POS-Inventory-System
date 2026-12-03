import { useState } from "react";
import { Pagination } from "../../../../shared/components/Pagination";
import { UserList } from "../components/UserList";
import { UserSearchForm } from "../components/UserSearchForm";
import { useUsersPageQuery } from "../hooks/get/useUsersPageQuery";

export function UserAdminPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [name, setName] = useState("");
  const { users, totalPages, loading, error } = useUsersPageQuery(
    name,
    page,
    size,
  );

  return (
    <div>
      <h1>Users</h1>
      <UserSearchForm
        onSearch={(searchName) => {
          setName(searchName);
          setPage(0);
        }}
        onClear={() => {
          setName("");
          setPage(0);
        }}
      />
      <UserList users={users} loading={loading} error={error} />
      <Pagination
        page={page}
        totalPages={totalPages}
        size={size}
        onPageChange={setPage}
        onSizeChange={(nextSize) => {
          setSize(nextSize);
          setPage(0);
        }}
      />
    </div>
  );
}
