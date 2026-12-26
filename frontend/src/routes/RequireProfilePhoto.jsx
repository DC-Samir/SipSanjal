import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getProfilePhoto } from "../api/profile";
import { useAuth } from "../hooks/useAuth";

export default function RequireProfilePhoto() {
  const { user } = useAuth();
  const location = useLocation();
  const [retryCount, setRetryCount] = useState(0);
  const [check, setCheck] = useState({ key: "", status: "checking", error: "" });
  const needsPhoto =
    user?.role === "USER" &&
    ["PROFESSIONAL", "EMPLOYER"].includes(user.profile_type);
  const requestKey = `${user?.id ?? "unknown"}:${retryCount}`;

  useEffect(() => {
    if (!needsPhoto) return undefined;
    let active = true;

    getProfilePhoto()
      .then(() => {
        if (active) setCheck({ key: requestKey, status: "ready", error: "" });
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 404) {
          setCheck({ key: requestKey, status: "missing", error: "" });
        } else {
          setCheck({
            key: requestKey,
            status: "error",
            error: requestError.message || "Unable to check your profile photo.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [needsPhoto, requestKey]);

  if (!needsPhoto) return <Outlet />;

  const status = check.key === requestKey ? check.status : "checking";
  if (status === "missing") {
    return (
      <Navigate
        to="/profile-photo-onboarding"
        state={{ from: location }}
        replace
      />
    );
  }
  if (status === "ready") return <Outlet />;

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl items-center justify-center px-4 py-10">
      <section className="w-full rounded-xl border border-[#e1e6ef] bg-white p-5 text-center shadow-sm">
        {status === "checking" ? (
          <p role="status" className="text-sm text-slate-600">
            Checking your profile photo...
          </p>
        ) : (
          <>
            <p role="alert" className="text-sm text-red-700">
              {check.error}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-3 text-xs font-semibold text-[#14325C] underline underline-offset-2"
            >
              Try again
            </button>
          </>
        )}
      </section>
    </main>
  );
}
