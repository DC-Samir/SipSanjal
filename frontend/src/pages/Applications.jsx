import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyApplications } from "../api/applications";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusStyle(status) {
  const styles = {
    SUBMITTED: "bg-blue-50 text-blue-700",
    IN_REVIEW: "bg-amber-50 text-amber-700",
    ACCEPTED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-rose-50 text-rose-700",
  };
  return styles[status] || "bg-slate-100 text-slate-700";
}

export default function Applications() {
  const { user } = useAuth();
  const isProfessional =
    user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const [applications, setApplications] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isProfessional) return undefined;
    let active = true;

    getMyApplications()
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid applications response.");
        }
        if (active) {
          setApplications(data);
          setError("");
          setLoaded(true);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load your applications.");
          setLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [isProfessional, retryCount]);

  function retry() {
    setLoaded(false);
    setError("");
    setRetryCount((count) => count + 1);
  }

  const loading = isProfessional && !loaded;

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Applications" },
      ]}
      title="My Applications"
    >
      <section className="mt-4" aria-live="polite">
        {!isProfessional ? (
          <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#172744]">
              Professional account required
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submitted applications are available to PROFESSIONAL accounts.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Track the status of your submitted applications.
              </p>
              <Link
                to="/opportunities"
                className="text-xs font-semibold text-[#14325C] underline underline-offset-2"
              >
                Browse opportunities
              </Link>
            </div>
            {error && (
              <div className="mb-3 space-y-2">
                <Alert>{error}</Alert>
                <button
                  type="button"
                  onClick={retry}
                  className="text-xs font-semibold text-[#14325C] underline underline-offset-2"
                >
                  Try again
                </button>
              </div>
            )}
            {loading ? (
              <div role="status" className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500">
                Loading applications...
              </div>
            ) : !error && applications.length === 0 ? (
              <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
                <p className="text-sm font-semibold text-[#172744]">No applications yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  When you apply to an opportunity, it will appear here.
                </p>
                <Link
                  to="/opportunities"
                  className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg bg-[#14325C] px-3.5 text-[11px] font-semibold text-white hover:bg-[#102947]"
                >
                  Find opportunities
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {applications.map((application) => (
                  <article
                    key={application.id}
                    className="min-w-0 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-[#172744]">
                          {application.opportunity_title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-600">
                          {application.employer_name} · {application.opportunity_location}
                        </p>
                        <p className="mt-2 text-[11px] text-slate-500">
                          Applied {formatDate(application.applied_at)}
                        </p>
                      </div>
                      <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle(application.status)}`}>
                        {application.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <Link
                      to={`/opportunities/${application.opportunity_id}`}
                      className="mt-3 inline-flex text-xs font-semibold text-[#14325C] underline underline-offset-2"
                    >
                      View opportunity
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </ExperiencePageLayout>
  );
}
