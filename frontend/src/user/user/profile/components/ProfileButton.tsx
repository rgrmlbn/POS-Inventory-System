import { useState } from "react";
import { FiSettings, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useProfileQuery } from "../hooks/get/useProfileQuery";
import { LogoutButton } from "./LogoutButton";



export function ProfileButton() {
  const { profile } = useProfileQuery();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);



  return (
    <div className="relative">
      <button
        aria-label="Profile"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface p-0 text-muted transition duration-150 ease-in-out hover:bg-page hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <FiUser aria-hidden="true" className="h-5 w-5 shrink-0" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-48 rounded-lg border border-border bg-surface p-2">
          <p className="mb-1 truncate border-b border-border px-3 py-2 pb-3 text-sm font-semibold text-foreground">
            {profile?.name ?? "Profile"}
          </p>
          
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/profile");
            }}
            className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground transition hover:bg-page"
          >
            <FiSettings aria-hidden="true" className="h-4 w-4" />
            Settings
          </button>

          <LogoutButton />
        </div>
      )}
    </div>
  );
}
