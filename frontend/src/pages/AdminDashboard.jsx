import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import Alert from "../components/ui/Alert";

const statisticCards = [
  { label: "Total users", key: "totalUsers" },
  { label: "Professionals", key: "totalProfessionals" },
  { label: "Employers", key: "totalEmployers" },
  { label: "Active opportunities", key: "activeOpportunities" },
  { label: "Pending verification requests", key: "pendingVerifications" },
  { label: "Total applications", key: "totalApplications" },
];

const dashboardStatisticKeys = [
  "totalUsers",
  "totalProfessionals",
  "totalEmployers",
  "activeOpportunities",
  "totalApplications",
  "totalExperiences",
  "totalAdministrators",
];

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function formatActivityTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDifference = Math.round((startOfToday - startOfDate) / 86_400_000);

  if (dayDifference === 0) {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  if (dayDifference === 1) return "Yesterday";
  return formatDate(value);
}

function isDashboardResponse(data) {
  return (
    data?.statistics &&
    dashboardStatisticKeys.every((key) => Number.isFinite(Number(data.statistics[key]))) &&
    Array.isArray(data.recentUsers) &&
    Array.isArray(data.recentExperiences)
  );
}

function formatNumber(value) {
  return Number(value).toLocaleString();
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [pendingVerificationCount, setPendingVerificationCount] = useState(null);
  const [verificationAvailable, setVerificationAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const [dashboardResult, evidenceResult] = await Promise.allSettled([
        api("/admin/dashboard"),
        api("/admin/evidence"),
      ]);

      if (!active) return;

      if (dashboardResult.status === "rejected") {
        setError(
          dashboardResult.reason?.message || "Unable to load dashboard.",
        );
      } else if (!isDashboardResponse(dashboardResult.value)) {
        setError("The server returned an invalid dashboard response.");
      } else {
        setDashboard(dashboardResult.value);
      }

      const pendingCount = evidenceResult.value?.pagination?.statusCounts?.PENDING;
      if (
        evidenceResult.status === "fulfilled" &&
        Array.isArray(evidenceResult.value?.data) &&
        Number.isFinite(Number(pendingCount))
      ) {
        setEvidence(evidenceResult.value.data);
        setPendingVerificationCount(Number(pendingCount));
        setVerificationAvailable(true);
      } else {
        setEvidence([]);
        setPendingVerificationCount(null);
        setVerificationAvailable(false);
      }
      setLoading(false);
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const activities = useMemo(() => {
    if (!dashboard) return [];
    return [
      ...dashboard.recentUsers.map((user) => ({
        id: `user-${user.id}`,
        createdAt: user.created_at,
        activity: `New user registered: ${user.name}`,
      })),
      ...dashboard.recentExperiences.map((experience) => ({
        id: `experience-${experience.id}`,
        createdAt: experience.created_at,
        activity: `${experience.user_name} added ${experience.job_title} at ${experience.company_name}`,
      })),
      ...evidence.map((record) => ({
        id: `evidence-${record.id}`,
        createdAt: record.created_at,
        activity: `Evidence submitted: ${record.document_title}`,
      })),
    ]
      .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
      .slice(0, 8);
  }, [dashboard, evidence]);

  const pendingVerifications = verificationAvailable
    ? pendingVerificationCount
    : null;

  const statistics = dashboard?.statistics;
  const metricValues = {
    totalUsers: statistics?.totalUsers,
    totalProfessionals: statistics?.totalProfessionals,
    totalEmployers: statistics?.totalEmployers,
    activeOpportunities: statistics?.activeOpportunities,
    totalApplications: statistics?.totalApplications,
    pendingVerifications,
  };

  return (
    <AdminPageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Dashboard" }]}
      title="Admin dashboard"
    >
      {error && (
        <div className="mt-4 space-y-3">
          <Alert>{error}</Alert>
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              setReloadKey((key) => key + 1);
            }}
            className="text-sm font-semibold text-[#14325C] underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <p className="mt-5 text-sm text-slate-600" role="status">
          Loading dashboard...
        </p>
      ) : !error && dashboard ? (
        <>
          {!verificationAvailable && (
            <div className="mt-4">
              <Alert>Verification statistics are currently unavailable.</Alert>
            </div>
          )}
          <section
            aria-label="Platform statistics"
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
          >
            {statisticCards.map((card) => {
              const value = card.key ? metricValues[card.key] : card.value;
              return (
                <article
                  key={card.label}
                  className="min-h-[78px] rounded-lg border border-[#e1e6ef] bg-white px-3 py-2.5"
                >
                  <p className="text-xl font-bold leading-6 text-[#17345d]">
                    {value === null || value === undefined
                      ? "—"
                      : formatNumber(value)}
                  </p>
                  <h2 className="mt-1 text-[10px] text-slate-500">
                    {card.label}
                  </h2>
                </article>
              );
            })}
          </section>

          <section aria-labelledby="recent-activity-heading" className="mt-5">
            <h2
              id="recent-activity-heading"
              className="text-xs font-semibold text-[#172744]"
            >
              Recent activity
            </h2>
            <div className="mt-2 overflow-x-auto rounded-lg border border-[#e1e6ef] bg-white">
              <table className="w-full min-w-[480px] border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-b border-[#e1e6ef] text-[9px] uppercase tracking-wide text-slate-500">
                    <th scope="col" className="w-[48%] px-2.5 py-2 font-medium">
                      Time
                    </th>
                    <th scope="col" className="px-2.5 py-2 font-medium">
                      Activity
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {activities.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-2.5 py-4 text-center text-slate-500">
                        No recent activity is available.
                      </td>
                    </tr>
                  ) : (
                    activities.map((item) => (
                      <tr key={item.id} className="border-b border-[#e1e6ef] last:border-b-0">
                        <td className="whitespace-nowrap px-2.5 py-2 text-[#263957]">
                          {formatActivityTime(item.createdAt)}
                        </td>
                        <td className="px-2.5 py-2 text-[#263957]">
                          {item.activity}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </AdminPageLayout>
  );
}
