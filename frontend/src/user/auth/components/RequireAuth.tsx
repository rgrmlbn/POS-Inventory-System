import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthService } from "../services/AuthService";

export function RequireAuth() {
  const location = useLocation();

  if (!AuthService.getAccessToken()) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
