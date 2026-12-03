import { useState } from "react";
import { usePermissionsQuery } from "../../permission/hooks/get/usePermissionsQuery";
import { RoleDeleteButton } from "../components/RoleDeleteButton";
import { RoleCreateForm } from "../components/RoleCreateForm";
import { RoleEditForm } from "../components/RoleEditForm";
import { RolePermissionsForm } from "../components/RolePermissionsForm";
import { useRolesQuery } from "../hooks/get/useRolesQuery";

export function RolesPage() {
  const { roles, loading, error } = useRolesQuery();
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const selectedRole = roles.find((role) => role.id === selectedRoleId);
  const {
    permissions,
    loading: permissionsLoading,
    error: permissionsError,
  } = usePermissionsQuery(Boolean(selectedRole));

  return (
    <div>
      <h1>Roles</h1>

      <section>
        <h2>Create role</h2>
        <RoleCreateForm />
      </section>

      {loading && <p>Loading roles...</p>}
      {error && <p>Failed to load roles.</p>}
      {!loading && !error && roles.length === 0 && <p>No roles found.</p>}

      {!loading &&
        !error &&
        roles.map((role) => (
          <div key={role.id}>
            <h2>{role.name}</h2>
            <p>{role.description || "No description"}</p>
            <p>Permissions: {role.permissions.join(", ") || "None"}</p>
            <button
              type="button"
              onClick={() =>
                setSelectedRoleId((current) =>
                  current === role.id ? null : role.id,
                )
              }
            >
              {selectedRoleId === role.id ? "Close" : "Edit"}
            </button>
            <RoleDeleteButton id={role.id} />
          </div>
        ))}

      {selectedRole && (
        <section>
          <h2>Edit role</h2>
          <RoleEditForm
            key={selectedRole.id}
            role={selectedRole}
            onDone={() => setSelectedRoleId(null)}
          />

          <h2>Manage permissions</h2>
          {permissionsLoading && <p>Loading permissions...</p>}
          {permissionsError && <p>Failed to load permissions.</p>}
          {!permissionsLoading && !permissionsError && (
            <RolePermissionsForm
              key={`${selectedRole.id}-${selectedRole.permissions.join(",")}`}
              role={selectedRole}
              permissions={permissions}
            />
          )}
        </section>
      )}
    </div>
  );
}
