import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDeleteUserMutation } from "../hooks/delete/useDeleteUserMutation";

export function UserDeleteButton({ id }: { id: number }) {
  const { deleteUser, deleting } = useDeleteUserMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleDelete() {
    setErrorMessage(null);

    deleteUser(id, {
      onSuccess: () => navigate("/users"),
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to delete user.")
          : "Failed to delete user.";
        setErrorMessage(message);
      },
    });
  }

  return (
    <>
      <button type="button" onClick={handleDelete} disabled={deleting}>
        {deleting ? "Deleting..." : "Delete"}
      </button>
      {errorMessage && <p>{errorMessage}</p>}
    </>
  );
}
