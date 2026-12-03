import axios from "axios";
import { useForm } from "react-hook-form";
import { useUpdateUserMutation } from "../hooks/patch/useUpdateUserMutation";
import type { User, UserUpdateRequest } from "../../types/User";

interface UserEditFormProps {
  user: User;
  onDone: () => void;
}

export function UserEditForm({ user, onDone }: UserEditFormProps) {
  const { updateUser, updating } = useUpdateUserMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserUpdateRequest>({
    defaultValues: { name: user.name, email: user.email },
  });

  function onSubmit(values: UserUpdateRequest) {
    updateUser(
      {
        id: user.id,
        request: {
          name: values.name.trim(),
          email: values.email.trim(),
        },
      },
      {
        onSuccess: () => onDone(),
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update user.")
            : "Failed to update user.";

          setError("root.server", { type: "server", message });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <input
          type="text"
          placeholder="Name"
          disabled={updating}
          {...register("name", {
            required: "Name is required",
            validate: (value) =>
              value.trim().length >= 5 || "Name must be at least 5 characters",
            maxLength: { value: 50, message: "Maximum 50 characters" },
          })}
        />
        {errors.name && <p>{errors.name.message}</p>}
      </div>

      <div>
        <input
          type="email"
          placeholder="Email"
          disabled={updating}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Provide a valid email address",
            },
          })}
        />
        {errors.email && <p>{errors.email.message}</p>}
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
