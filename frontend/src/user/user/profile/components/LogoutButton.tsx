import { useLogoutMutation } from "../hooks/post/useLogoutMutation";
import { FiLogOut } from "react-icons/fi";
import { AuthService } from "../../../auth/services/AuthService";
import { useNavigate } from "react-router-dom";

export function LogoutButton() {
  const { logout, loggingOut } = useLogoutMutation();
  const navigate = useNavigate();

  function onLogout() {
    logout(undefined, {
      onSuccess: () => {
        AuthService.clearTokens();
        navigate("/", { replace: true });
      },
    });
  }

  return (
    <button
      type="button"
      onClick={onLogout}
      disabled={loggingOut}
      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-danger transition hover:bg-page disabled:cursor-not-allowed disabled:opacity-70"
    >
      <FiLogOut aria-hidden="true" className="h-4 w-4" />
      {loggingOut ? "Logging out..." : "Logout"}
    </button>
  );
}
