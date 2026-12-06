import axios from "axios";
import { useState } from "react";
import { FiLoader, FiTrash2, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { AuthService } from "../../../auth/services/AuthService";
import { Modal } from "../../../../shared/components/Modal";
import { useDeleteMyAccountMutation } from "../hooks/delete/useDeleteMyAccountMutation";

export function ProfileDeleteButton({ id }: { id: number }) {
  const { deleteMyAccount, deleting } = useDeleteMyAccountMutation();
  const [isConfirming, setIsConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleDelete() {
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
      <button
        aria-label="Delete account"
        className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-danger/30 bg-surface px-3.5 py-2 text-sm font-medium text-danger transition hover:border-danger hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
        type="button"
        onClick={() => {
          setErrorMessage(null);
          setIsConfirming(true);
        }}
      >
        <FiTrash2 aria-hidden="true" className="h-4 w-4" />
        Delete account
      </button>

      {isConfirming && (
        <Modal
          title="Delete account"
          onClose={() => {
            if (!deleting) {
              setIsConfirming(false);
              setErrorMessage(null);
            }
          }}
        >
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-6 text-muted">
              Are you sure you want to delete your account? This action cannot
              be undone.
            </p>
            {errorMessage && (
              <p
                className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
                role="alert"
              >
                {errorMessage}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                type="button"
                disabled={deleting}
                onClick={() => {
                  setIsConfirming(false);
                  setErrorMessage(null);
                }}
              >
                <FiX aria-hidden="true" className="h-4 w-4" />
                Cancel
              </button>
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-danger px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition duration-150 ease-in-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                type="button"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? (
                  <FiLoader
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <FiTrash2 aria-hidden="true" className="h-4 w-4" />
                )}
                {deleting ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
