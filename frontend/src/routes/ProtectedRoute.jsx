import { lazy, Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const NotFound = lazy(() => import("../pages/NotFound"));
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return <p className="p-10 text-center text-slate-600">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (role && user.role !== role) {
    return (
      <Suspense fallback={<p role="status" className="p-10 text-center text-slate-600">Loading page...</p>}>
        <NotFound />
      </Suspense>
    );
  }
  return <Outlet />;
}
