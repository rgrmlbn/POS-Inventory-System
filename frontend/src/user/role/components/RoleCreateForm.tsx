import axios from "axios";
import { useForm } from "react-hook-form";
import { useCreateRoleMutation } from "../hooks/post/useCreateRoleMutation";
import type { RoleCreateRequest } from "../types/Role";

export function RoleCreateForm() {
  const { createRole, creating } = useCreateRoleMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RoleCreateRequest>({
    defaultValues: { name: "", description: "" },
  });

  function onSubmit(values: RoleCreateRequest) {
    createRole(
      {
        name: values.name.trim(),
        description: values.description.trim(),
      },
      {
        onSuccess: () => reset(),
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to create role.")
            : "Failed to create role.";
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
            disabled={creating}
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
            disabled={creating}
            {...register("description", {
              maxLength: { value: 255, message: "Maximum 255 characters" },
            })}
          />
        </label>
        {errors.description && <p>{errors.description.message}</p>}
      </div>

      <button type="submit" disabled={creating}>
        {creating ? "Adding..." : "Add role"}
      </button>
      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
