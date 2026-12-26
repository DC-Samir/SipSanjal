import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function RoleRoute({ roles = [], profileTypes = [] }) {
  const { user } = useAuth();
  const roleAllowed = roles.includes(user?.role);
  const profileAllowed =
    user?.role === "USER" && profileTypes.includes(user.profile_type);

  return roleAllowed || profileAllowed ? (
    <Outlet />
  ) : (
    <Navigate to="/forbidden" replace />
  );
}
