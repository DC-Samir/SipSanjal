import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getAuthenticatedDestination } from "../utils/authRedirect";
export default function GuestRoute() {
const { user, loading } = useAuth();
const location = useLocation();
if (loading) {
return <p className="p-10 text-center text-slate-600">Loading...</p>;
}
if (user) {
if (location.pathname === "/login") {
return <Outlet />;
}
const destination = getAuthenticatedDestination(
user,
location.state?.from?.pathname,
);
return <Navigate to={destination} replace />;
}
return <Outlet />;
}
