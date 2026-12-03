import axios from "axios";
import { useForm } from "react-hook-form";
import { useUpdateProfileMutation } from "../hooks/patch/useUpdateProfileMutation";
import type { User, UserUpdateRequest } from "../../types/User";

export function ProfileEditForm({ user }: { user: User }) {
  const { updateProfile, updating } = useUpdateProfileMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserUpdateRequest>({
    defaultValues: { name: user.name, email: user.email },
  });

  function onSubmit(values: UserUpdateRequest) {
    updateProfile(
      { name: values.name.trim(), email: values.email.trim() },
      {
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update profile.")
            : "Failed to update profile.";
          setError("root.server", { type: "server", message });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label>
          Name
          <input
            type="text"
            disabled={updating}
            {...register("name", {
              required: "Name is required",
              validate: (value) =>
                value.trim().length >= 5 ||
                "Name must be at least 5 characters",
              maxLength: { value: 50, message: "Maximum 50 characters" },
            })}
          />
        </label>
        {errors.name && <p>{errors.name.message}</p>}
      </div>

      <div>
        <label>
          Email
          <input
            type="email"
            disabled={updating}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Provide a valid email address",
              },
            })}
          />
        </label>
        {errors.email && <p>{errors.email.message}</p>}
      </div>

      <button type="submit" disabled={updating}>
        {updating ? "Saving..." : "Save profile"}
      </button>
      {errors.root?.server && <p>{errors.root.server.message}</p>}
    </form>
  );
}
