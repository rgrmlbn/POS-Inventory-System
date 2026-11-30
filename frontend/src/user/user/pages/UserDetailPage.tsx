import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { UserDeleteButton } from "../components/UserDeleteButton";
import { UserEditForm } from "../components/UserEditForm";
import { useUserQuery } from "../hooks/get/useUserQuery";
import type { User } from "../types/User";

function UserDetails({ user }: { user: User }) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return <UserEditForm user={user} onDone={() => setIsEditing(false)} />;
  }

  return (
    <div>
      <h1>{user.name}</h1>
      <p>
        <b>Email: </b>
        {user.email}
      </p>
      <p>
        <b>Roles: </b>
        {user.roles.join(", ") || "None"}
      </p>
      <p>
        <b>Permissions: </b>
        {user.permissions.join(", ") || "None"}
      </p>
      <button type="button" onClick={() => setIsEditing(true)}>
        Edit
      </button>
      <UserDeleteButton id={user.id} />
    </div>
  );
}

export function UserDetailPage() {
  const { id } = useParams();
  const userId = Number(id);
  const { user, loading, error } = useUserQuery(userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return (
      <div>
        <Link to="/users">Back to users</Link>
        <p>User not found.</p>
      </div>
    );
  }
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Failed to load user.</p>;
  if (!user) return <p>User not found.</p>;

  return (
    <div>
      <Link to="/users">Back to users</Link>
      <UserDetails key={user.id} user={user} />
    </div>
  );
}
