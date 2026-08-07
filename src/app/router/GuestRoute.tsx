import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { getDefaultRouteForUser } from "@/shared/lib/auth";
import { Loader } from "@/shared/ui";

export function GuestRoute() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <Loader />;
  }
  if (user) {
    return <Navigate to={getDefaultRouteForUser(user)} replace />;
  }
  return <Outlet />;
}
