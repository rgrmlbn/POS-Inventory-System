      import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthService } from "../../../auth/services/AuthService";
import { useDeleteMyAccountMutation } from "../hooks/delete/useDeleteMyAccountMutation";

export function ProfileDeleteButton({ id }: { id: number }) {
  const { deleteMyAccount, deleting } = useDeleteMyAccountMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleDelete() {
    if (!window.confirm("Are you sure you want to delete your account?")) {
      return;
    }

    setErrorMessage(null);
    deleteMyAccount(id, {
      onSuccess: () => {
        AuthService.clearTokens();
        navigate("/login", { replace: true });
      },
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? (error.response?.data?.message ?? "Failed to delete account.")
          : "Failed to delete account.";
        setErrorMessage(message);
      },
    });
  }

  return (
    <>
      <button type="button" onClick={handleDelete} disabled={deleting}>
        {deleting ? "Deleting..." : "Delete my account"}
      </button>
      {errorMessage && <p>{errorMessage}</p>}
    </>
  );
}
