import axios from "axios";
import { useState, type ReactNode } from "react";
import {
  FiCheck,
  FiEdit2,
  FiLoader,
  FiShield,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { UserDeleteButton } from "../button/UserDeleteButton";
import { UserEditForm } from "../components/UserEditForm";
import { Modal } from "../../../../shared/components/Modal";
import { useUserQuery } from "../hooks/get/useUserQuery";
import { useDeleteUserMutation } from "../hooks/delete/useDeleteUserMutation";
import { UserRoleAssignmentForm } from "../../role/components/UserRoleAssignmentForm";
import { useUserPermissionQuery } from "../../../permission/hooks/get/useUserPermissionQuery";

interface UserDetailItemProps {
  label: string;
  value: string | ReactNode;
}

function UserDetailItem({ label, value }: UserDetailItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </dd>
    </div>
  );
}

export function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const userId = Number(id);
  const { user, loading, error } = useUserQuery(userId);
  const { deleteUser, deleting } = useDeleteUserMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isAssigningRoles, setIsAssigningRoles] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [returnToUsers, setReturnToUsers] = useState(false);

  const { permissions } = useUserPermissionQuery();
  const canEditUser = permissions.includes("USER_UPDATE");
  const canDeleteUser = permissions.includes("USER_DELETE");
  const canAssignRoles = permissions.includes("USER_ASSIGN_ROLE");

  function confirmDelete() {
    if (!user) return;

    deleteUser(user.id, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        setDeleteError(null);
        setReturnToUsers(true);
        setSuccessMessage("User deleted successfully.");
      },
      onError: (mutationError) => {
        const message = axios.isAxiosError(mutationError)
          ? (mutationError.response?.data?.message ?? "Failed to delete user.")
          : "Failed to delete user.";

        setDeleteError(message);
      },
    });
  }

  function closeSuccessModal() {
    setSuccessMessage(null);
    if (returnToUsers) navigate("/users");
  }

  if (!Number.isInteger(userId) || userId <= 0) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        User not found.
      </p>
    );
  }

  if (loading && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading user...
      </p>
    );
  }

  if (error && !successMessage) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load user.
      </p>
    );
  }

  if (!user && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        User not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {user && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="p-4 sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                  User details
                </p>
                <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {user.name}
                </h1>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                {canAssignRoles && (
                  <button
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                    type="button"
                    onClick={() => setIsAssigningRoles(true)}
                  >
                    <FiShield aria-hidden="true" className="h-4 w-4" />
                    Assign roles
                  </button>
                )}
                {canEditUser && (
                  <button
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                    type="button"
                    onClick={() => setIsEditing(true)}
                  >
                    <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                    Edit user
                  </button>
                )}

                {canDeleteUser && (
                  <UserDeleteButton
                    name={user.name}
                    onDelete={() => {
                      setDeleteError(null);
                      setIsDeleteModalOpen(true);
                    }}
                  />
                )}
              </div>
            </header>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <UserDetailItem
                label="Roles"
                value={
                  <span className="flex flex-wrap gap-1.5">
                    {user.roles.map((role) => (
                      <span
                        key={role}
                        className="rounded-full bg-brand-soft uppercase px-2.5 py-1 text-xs font-medium text-brand"
                      >
                        {role
                          .split("_")
                          .map((w) => w.charAt(0) + w.slice(1))
                          .join(" ")}
                      </span>
                    ))}
                  </span>
                }
              />
              <UserDetailItem label="Email" value={user.email} />
              <UserDetailItem
                label="Permissions"
                value={
                  <span className="flex flex-wrap gap-1.5">
                    {user.permissions.map((permission) => (
                      <span
                        key={permission}
                        className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand"
                      >
                        {permission
                          .split("_")
                          .map((w) => w.charAt(0) + w.slice(1))
                          .join(" ")}
                      </span>
                    ))}
                  </span>
                }
              />
            </dl>
          </div>
        </section>
      )}

      {isEditing && user && (
        <Modal title="Edit user" onClose={() => setIsEditing(false)}>
          <UserEditForm
            key={user.id}
            user={user}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => {
              setIsEditing(false);
              setSuccessMessage("User updated successfully.");
            }}
          />
        </Modal>
      )}

      {isAssigningRoles && user && (
        <Modal
          title="Assign user roles"
          onClose={() => setIsAssigningRoles(false)}
        >
          <UserRoleAssignmentForm
            user={user}
            onCancel={() => setIsAssigningRoles(false)}
            onSuccess={() => {
              setIsAssigningRoles(false);
              setSuccessMessage("User roles updated successfully.");
            }}
          />
        </Modal>
      )}

      {isDeleteModalOpen && user && (
        <Modal
          title="Confirm deletion"
          onClose={() => {
            if (!deleting) {
              setIsDeleteModalOpen(false);
              setDeleteError(null);
            }
          }}
        >
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-6 text-muted">
              Are you sure you want to delete{" "}
              <strong className="break-words font-semibold text-foreground">
                {user.name}
              </strong>
              ? This action cannot be undone.
            </p>
            {deleteError && (
              <p
                className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
                role="alert"
              >
                {deleteError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                type="button"
                disabled={deleting}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeleteError(null);
                }}
              >
                <FiX aria-hidden="true" className="h-4 w-4" />
                Cancel
              </button>
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-danger px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition duration-150 ease-in-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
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

      {successMessage && (
        <Modal title="Success" onClose={closeSuccessModal}>
          <div className="flex flex-col gap-5">
            <p
              className="flex items-center gap-3 text-sm leading-6 text-foreground"
              role="status"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <FiCheck aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">{successMessage}</span>
            </p>
            <div className="flex justify-end">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto sm:text-sm"
                type="button"
                onClick={closeSuccessModal}
              >
                <FiCheck aria-hidden="true" className="h-4 w-4" />
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
