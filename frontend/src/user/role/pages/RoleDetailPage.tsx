import axios from "axios";
import { useState } from "react";
import {
  FiArrowLeft,
  FiCheck,
  FiEdit2,
  FiLoader,
  FiShield,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Modal } from "../../../shared/components/Modal";
import { usePermissionsQuery } from "../../permission/hooks/get/usePermissionsQuery";
import { RoleDeleteButton } from "../button/RoleDeleteButton";
import { RoleEditForm } from "../components/RoleEditForm";
import { RolePermissionsForm } from "../components/RolePermissionsForm";
import { useDeleteRoleMutation } from "../hooks/delete/useDeleteRoleMutation";
import { useRoleQuery } from "../hooks/get/useRoleQuery";

export function RoleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [isSettingPermissions, setIsSettingPermissions] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [returnToRoles, setReturnToRoles] = useState(false);
  const { role, loading, error } = useRoleQuery(Number(id));
  const { deleteRole, deleting } = useDeleteRoleMutation();
  const {
    permissions,
    loading: permissionsLoading,
    error: permissionsError,
  } = usePermissionsQuery(isSettingPermissions && Boolean(role));

  function confirmDelete() {
    if (!role) return;

    deleteRole(role.id, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        setDeleteError(null);
        setReturnToRoles(true);
        setSuccessMessage("Role deleted successfully.");
      },
      onError: (mutationError) => {
        const message = axios.isAxiosError(mutationError)
          ? (mutationError.response?.data?.message ?? "Failed to delete role.")
          : "Failed to delete role.";
        setDeleteError(message);
      },
    });
  }

  function closeSuccessModal() {
    setSuccessMessage(null);
    if (returnToRoles) navigate("/roles");
  }

  if (loading && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading role...
      </p>
    );
  }

  if (error && !successMessage) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load role details.
      </p>
    );
  }

  if (!role && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Role not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        to="/roles"
      >
        <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to roles
      </Link>

      {role && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="p-4 sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                  Role details
                </p>
                <h1
                  id="role-details-title"
                  className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {role.name}
                </h1>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                <button
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                  type="button"
                  onClick={() => {
                    setIsSettingPermissions(false);
                    setIsEditingRole(true);
                  }}
                >
                  <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                  Edit role
                </button>
                <button
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                  type="button"
                  onClick={() => {
                    setIsEditingRole(false);
                    setIsSettingPermissions(true);
                  }}
                >
                  <FiShield aria-hidden="true" className="h-4 w-4" />
                  Set permissions
                </button>
                <RoleDeleteButton
                  roleName={role.name}
                  onDelete={() => {
                    setDeleteError(null);
                    setIsDeleteModalOpen(true);
                  }}
                />
              </div>
            </header>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
                <dt className="text-xs font-medium text-muted sm:text-sm">
                  Description
                </dt>
                <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
                  {role.description || "No description"}
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
                <dt className="text-xs font-medium text-muted sm:text-sm">
                  Permissions
                </dt>
                <dd className="mt-2">
                  {role.permissions.length === 0 ? (
                    <span className="text-sm font-medium text-foreground">
                      None
                    </span>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {role.permissions.map((permission) => (
                        <li
                          key={permission}
                          className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
                        >
                          {permission}
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      )}

      {isEditingRole && role && (
        <Modal
          title={`Edit ${role.name}`}
          onClose={() => setIsEditingRole(false)}
        >
          <RoleEditForm
            key={role.id}
            role={role}
            onCancel={() => setIsEditingRole(false)}
            onSuccess={() => {
              setIsEditingRole(false);
              setSuccessMessage("Role updated successfully.");
            }}
          />
        </Modal>
      )}

      {isSettingPermissions && role && (
        <Modal
          title={`Set permissions for ${role.name}`}
          onClose={() => setIsSettingPermissions(false)}
        >
          {permissionsLoading && (
            <p
              className="rounded-lg border border-border bg-page/50 px-4 py-6 text-center text-sm text-muted"
              role="status"
            >
              Loading permissions...
            </p>
          )}
          {!permissionsLoading && permissionsError && (
            <p
              className="rounded-lg border border-danger/20 bg-danger/5 px-4 py-6 text-center text-sm text-danger"
              role="alert"
            >
              Failed to load permissions.
            </p>
          )}
          {!permissionsLoading && !permissionsError && (
            <RolePermissionsForm
              key={`${role.id}-${role.permissions.join(",")}`}
              role={role}
              permissions={permissions}
              onCancel={() => setIsSettingPermissions(false)}
              onSuccess={() => {
                setIsSettingPermissions(false);
                setSuccessMessage("Permissions updated successfully.");
              }}
            />
          )}
        </Modal>
      )}

      {isDeleteModalOpen && role && (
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
              Are you sure you want to delete <strong>{role.name}</strong>? This
              action cannot be undone.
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
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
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
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-danger/30 bg-surface px-5 py-2.5 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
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
