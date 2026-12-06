import { ProfileDeleteButton } from "../components/ProfileDeleteButton";
import { ProfileEditForm } from "../components/ProfileEditForm";
import { ProfilePasswordForm } from "../components/ProfilePasswordForm";
import { useProfileQuery } from "../hooks/get/useProfileQuery";

export function ProfilePage() {
  const { profile, loading, error } = useProfileQuery();

  if (loading) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Loading profile...
      </p>
    );
  }
  if (error) {
    return (
      <p
        className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
        role="alert"
      >
        Failed to load profile.
      </p>
    );
  }
  if (!profile) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
        Profile not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          View and manage your account details.
        </p>
      </header>

      <section
        aria-labelledby="profile-details-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="p-4 sm:p-6">
          <header>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
              Account details
            </p>
            <h2
              id="profile-details-title"
              className="mt-2 break-words text-xl font-semibold text-foreground sm:text-2xl"
            >
              {profile.name}
            </h2>
          </header>
          <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="rounded-lg border border-border bg-page/50 p-3.5 sm:p-4">
              <dt className="text-xs font-medium text-muted sm:text-sm">
                Email
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
                {profile.email}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="profile-update-title"
          className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6"
        >
          <header className="mb-5">
            <h2
              id="profile-update-title"
              className="text-lg font-semibold text-foreground"
            >
              Update profile
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Change your name or email address.
            </p>
          </header>
          <ProfileEditForm key={profile.id} user={profile} />
        </section>

        <section
          aria-labelledby="profile-password-title"
          className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6"
        >
          <header className="mb-5">
            <h2
              id="profile-password-title"
              className="text-lg font-semibold text-foreground"
            >
              Change password
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Use a strong password that you do not use elsewhere.
            </p>
          </header>
          <ProfilePasswordForm />
        </section>
      </div>

      <section
        aria-labelledby="profile-delete-title"
        className="rounded-xl border border-danger/20 bg-danger/5 p-4 shadow-sm sm:p-6"
      >
        <header className="mb-4">
          <h2
            id="profile-delete-title"
            className="text-lg font-semibold text-foreground"
          >
            Delete account
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Deleting your account will end your access to this system.
          </p>
        </header>
        <ProfileDeleteButton id={profile.id} />
      </section>
    </div>
  );
}
