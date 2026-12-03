import axios from "axios";
import { useState } from "react";
import { useDeleteRoleMutation } from "../hooks/delete/useDeleteRoleMutation";

export function RoleDeleteButton({ id }: { id: number }) {
  const { deleteRole, deleting } = useDeleteRoleMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this role?")) {
      return;
    }

    setErrorMessage(null);
    deleteRole(id, {
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to delete role.")
          : "Failed to delete role.";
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
