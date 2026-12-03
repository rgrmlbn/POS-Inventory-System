import { ProfileDeleteButton } from "../components/ProfileDeleteButton";
import { ProfileEditForm } from "../components/ProfileEditForm";
import { ProfilePasswordForm } from "../components/ProfilePasswordForm";
import { useProfileQuery } from "../hooks/get/useProfileQuery";

export function ProfilePage() {
  const { profile, loading, error } = useProfileQuery();

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Failed to load profile.</p>;
  if (!profile) return <p>Profile not found.</p>;

  return (
    <div>
      <h1>My profile</h1>
      <p>{profile.name}</p>
      <p>{profile.email}</p>

      <section>
        <h2>Update profile</h2>
        <ProfileEditForm key={profile.id} user={profile} />
      </section>

      <section>
        <h2>Change password</h2>
        <ProfilePasswordForm />
      </section>

      <section>
        <h2>Delete account</h2>
        <ProfileDeleteButton id={profile.id} />
      </section>
    </div>
  );
}
