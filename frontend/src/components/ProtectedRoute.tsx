import { Navigate, Outlet } from "react-router-dom";
import { homeForRole, useAuth } from "../context/AuthContext";
import type { Role } from "../types/api";
import { LoadingState } from "./ui/Status";

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingState />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }

  return <Outlet />;
}
