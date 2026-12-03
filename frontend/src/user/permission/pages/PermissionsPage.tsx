import { usePermissionsQuery } from "../hooks/get/usePermissionsQuery";

export function PermissionsPage() {
  const { permissions, loading, error } = usePermissionsQuery();

  return (
    <div>
      <h1>Permissions</h1>
      {loading && <p>Loading permissions...</p>}
      {error && <p>Failed to load permissions.</p>}
      {!loading && !error && permissions.length === 0 && (
        <p>No permissions found.</p>
      )}
      {!loading && !error && permissions.length > 0 && (
        <ul>
          {permissions.map((permission) => (
            <li key={permission.id}>{permission.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
