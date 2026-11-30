import { Link } from "react-router-dom";
import type { User } from "../types/User";

interface UserListProps {
  users: User[];
  loading: boolean;
  error: unknown;
}

function UserItem({ user }: { user: User }) {
  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <p>Roles: {user.roles.join(", ") || "None"}</p>
      <Link to={`/users/${user.id}`}>View details</Link>
    </div>
  );
}

export function UserList({ users, loading, error }: UserListProps) {
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Failed to load users.</p>;
  if (users.length === 0) return <p>No users found.</p>;

  return (
    <>
      {users.map((user) => (
        <UserItem key={user.id} user={user} />
      ))}
    </>
  );
}
