import { FiTrash2 } from "react-icons/fi";

interface RoleDeleteButtonProps {
  roleName: string;
  onDelete: () => void;
}

export function RoleDeleteButton({
  roleName,
  onDelete,
}: RoleDeleteButtonProps) {
  return (
    <button
      aria-label={`Delete ${roleName}`}
      className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-danger/30 bg-surface px-3.5 py-2 text-sm font-medium text-danger transition hover:border-danger hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
      type="button"
      onClick={onDelete}
    >
      <FiTrash2 aria-hidden="true" className="h-4 w-4" />
      Delete
    </button>
  );
}
