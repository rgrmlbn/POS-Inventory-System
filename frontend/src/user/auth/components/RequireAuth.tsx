import { Navigate, Outlet } from "react-router-dom";
import { AuthService } from "../services/AuthService";

export function RequireAuth() {
  if (!AuthService.getAccessToken()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

