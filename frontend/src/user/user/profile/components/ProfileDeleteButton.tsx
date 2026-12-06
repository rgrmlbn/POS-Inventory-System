import axios from "axios";
import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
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
    <div className="flex flex-col gap-3">
      <button
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-danger/30 bg-surface px-4 py-2.5 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
        type="button"
        onClick={handleDelete}
        disabled={deleting}
      >
        <FiTrash2 aria-hidden="true" className="h-4 w-4" />
        {deleting ? "Deleting..." : "Delete my account"}
      </button>
      {errorMessage && (
        <p
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
