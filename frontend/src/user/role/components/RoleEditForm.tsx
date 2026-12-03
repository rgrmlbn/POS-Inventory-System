import axios from "axios";
import { useForm } from "react-hook-form";
import { useUpdateRoleMutation } from "../hooks/patch/useUpdateRoleMutation";
import type { Role, RoleUpdateRequest } from "../types/Role";

interface RoleEditFormProps {
  role: Role;
  onDone: () => void;
}

export function RoleEditForm({ role, onDone }: RoleEditFormProps) {
  const { updateRole, updating } = useUpdateRoleMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RoleUpdateRequest>({
    defaultValues: {
      name: role.name,
      description: role.description ?? "",
    },
  });

  function onSubmit(values: RoleUpdateRequest) {
    updateRole(
      {
        id: role.id,
        request: {
          name: values.name.trim(),
          description: values.description.trim(),
        },
      },
      {
        onSuccess: onDone,
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update role.")
            : "Failed to update role.";
          setError("root.server", { type: "server", message });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label>
          Role name
          <input
            type="text"
            disabled={updating}
            {...register("name", {
              required: "Role name is required",
              minLength: { value: 2, message: "Minimum 2 characters" },
              maxLength: { value: 50, message: "Maximum 50 characters" },
              pattern: {
                value: /^[A-Za-z][A-Za-z0-9_ ]*$/,
                message:
                  "Start with a letter; use only letters, numbers, spaces, and underscores",
              },
            })}
          />
        </label>
        {errors.name && <p>{errors.name.message}</p>}
      </div>

      <div>
        <label>
          Description
          <textarea
            disabled={updating}
            {...register("description", {
              maxLength: { value: 255, message: "Maximum 255 characters" },
            })}
          />
        </label>
        {errors.description && <p>{errors.description.message}</p>}
      </div>

      <button type="submit" disabled={updating}>
        {updating ? "Saving..." : "Save"}
      </button>
      <button type="button" onClick={onDone} disabled={updating}>
        Cancel
      </button>
      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
