import { Navigate, Outlet } from "react-router-dom";
import { AuthService } from "../services/AuthService";

export function RequireGuest() {
  if (AuthService.getAccessToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
