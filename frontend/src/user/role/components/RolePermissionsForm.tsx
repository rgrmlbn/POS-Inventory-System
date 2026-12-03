import axios from "axios";
import { useForm } from "react-hook-form";
import { useSetRolePermissionsMutation } from "../hooks/put/useSetRolePermissionsMutation";
import type { Permission } from "../../permission/types/Permission";
import type { Role, RolePermissionsRequest } from "../types/Role";

interface RolePermissionsFormProps {
  role: Role;
  permissions: Permission[];
}

export function RolePermissionsForm({
  role,
  permissions,
}: RolePermissionsFormProps) {
  const { setRolePermissions, updating } = useSetRolePermissionsMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RolePermissionsRequest>({
    defaultValues: { permissions: role.permissions },
  });

  function onSubmit(values: RolePermissionsRequest) {
    setRolePermissions(
      { id: role.id, request: values },
      {
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ??
              "Failed to update role permissions.")
            : "Failed to update role permissions.";
          setError("root.server", { type: "server", message });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset disabled={updating}>
        <legend>Permissions for {role.name}</legend>
        {permissions.map((permission) => (
          <label key={permission.id}>
            <input
              type="checkbox"
              value={permission.name}
              {...register("permissions")}
            />
            {permission.name}
          </label>
        ))}
      </fieldset>
      <button type="submit" disabled={updating}>
        {updating ? "Saving..." : "Save permissions"}
      </button>
      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
