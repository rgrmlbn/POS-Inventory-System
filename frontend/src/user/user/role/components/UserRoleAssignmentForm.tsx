import axios from "axios";
import { useForm } from "react-hook-form";
import { useRolesQuery } from "../../../role/hooks/get/useRolesQuery";
import type { Role } from "../../../role/types/Role";
import { useAssignUserRolesMutation } from "../hooks/put/useAssignUserRolesMutation";
import type { User } from "../../types/User";
import type { UserRoleAssignmentRequest } from "../types/UserRole";

interface UserRoleAssignmentFormProps {
  user: User;
  onDone: () => void;
}

interface UserRoleFormValues {
  roleIds: string[];
}

export function UserRoleAssignmentForm({
  user,
  onDone,
}: UserRoleAssignmentFormProps) {
  const { roles, loading, error } = useRolesQuery();

  if (loading) {
    return (
      <>
        <p>Loading roles...</p>
        <button type="button" onClick={onDone}>
          Cancel
        </button>
      </>
    );
  }
  if (error) {
    return (
      <>
        <p>Failed to load roles.</p>
        <button type="button" onClick={onDone}>
          Cancel
        </button>
      </>
    );
  }

  return <UserRoleSelectionForm user={user} roles={roles} onDone={onDone} />;
}

function UserRoleSelectionForm({
  user,
  roles,
  onDone,
}: UserRoleAssignmentFormProps & { roles: Role[] }) {
  const { assignRoles, assigning } = useAssignUserRolesMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserRoleFormValues>({
    defaultValues: {
      roleIds: roles
        .filter((role) => user.roles.includes(role.name))
        .map((role) => String(role.id)),
    },
  });

  function onSubmit(values: UserRoleFormValues) {
    const request: UserRoleAssignmentRequest = {
      roleIds: (values.roleIds ?? []).map(Number),
    };

    assignRoles(
      { id: user.id, request },
      {
        onSuccess: onDone,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to assign roles.")
            : "Failed to assign roles.";
          setError("root.server", { type: "server", message });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset disabled={assigning}>
        <legend>Assign roles</legend>
        {roles.map((role) => (
          <label key={role.id}>
            <input
              type="checkbox"
              value={role.id}
              {...register("roleIds")}
            />
            {role.name}
          </label>
        ))}
      </fieldset>
      <button type="submit" disabled={assigning}>
        {assigning ? "Saving..." : "Save roles"}
      </button>
      <button type="button" onClick={onDone} disabled={assigning}>
        Cancel
      </button>
      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
