import { useState, type ReactNode } from "react";
import { FiCheck, FiEdit2, FiLock } from "react-icons/fi";
import { Modal } from "../../../../shared/components/Modal";
import { ProfileDeleteButton } from "../components/ProfileDeleteButton";
import { ProfileEditForm } from "../components/ProfileEditForm";
import { ProfilePasswordForm } from "../components/ProfilePasswordForm";
import { useProfileQuery } from "../hooks/get/useProfileQuery";
import { useUserPermissionQuery } from "../../../permission/hooks/get/useUserPermissionQuery";

interface ProfileDetailItemProps {
  label: string;
  value: string | ReactNode;
}

function ProfileDetailItem({ label, value }: ProfileDetailItemProps) {
  return (
    <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
      <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </dd>
    </div>
  );
}

export function ProfilePage() {
  const { profile, loading, error } = useProfileQuery();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { permissions } = useUserPermissionQuery();
  const canEditProfile = permissions.includes("USER_UPDATE");
  const canDeleteProfile = permissions.includes("USER_DELETE");

  if (loading && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading profile...
      </p>
    );
  }
  if (error && !successMessage) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load profile.
      </p>
    );
  }
  if (!profile && !successMessage) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Profile not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {profile && (
        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="p-4 sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
                  Profile
                </p>
                <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {profile.name}
                </h1>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                {canEditProfile && (
                  <>
                    <button
                      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                    >
                      <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                      Edit user
                    </button>

                    <button
                      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto sm:text-sm"
                      type="button"
                      onClick={() => setIsEditingPassword(true)}
                    >
                      <FiLock aria-hidden="true" className="h-4 w-4" />
                      Edit password
                    </button>
                  </>
                )}
                {canDeleteProfile && (
                  <ProfileDeleteButton id={profile.id} />
                )}

              </div>
            </header>
            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <ProfileDetailItem
                label="Roles"
                value={
                  <span className="flex flex-wrap gap-1.5">
                    {profile.roles.map((role) => (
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
              <ProfileDetailItem label="Email" value={profile.email} />
              <ProfileDetailItem
                label="Permissions"
                value={
                  <span className="flex flex-wrap gap-1.5">
                    {profile.permissions.map((permission) => (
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

      {isEditingProfile && profile && (
        <Modal title="Edit profile" onClose={() => setIsEditingProfile(false)}>
          <ProfileEditForm
            key={profile.id}
            user={profile}
            onCancel={() => setIsEditingProfile(false)}
            onSuccess={() => {
              setIsEditingProfile(false);
              setSuccessMessage("Profile updated successfully.");
            }}
          />
        </Modal>
      )}

      {isEditingPassword && (
        <Modal
          title="Change password"
          onClose={() => setIsEditingPassword(false)}
        >
          <ProfilePasswordForm
            onCancel={() => setIsEditingPassword(false)}
            onSuccess={() => {
              setIsEditingPassword(false);
              setSuccessMessage("Password changed successfully.");
            }}
          />
        </Modal>
      )}

      {successMessage && (
        <Modal title="Success" onClose={() => setSuccessMessage(null)}>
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
                onClick={() => setSuccessMessage(null)}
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
