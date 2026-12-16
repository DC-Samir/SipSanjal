import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";

const unavailableStatistics = [
  {
    label: "Verified",
    detail: "Verification tracking unavailable",
  },
  {
    label: "Applications",
    detail: "Application data unavailable",
  },
  {
    label: "Shortlisted",
    detail: "Application data unavailable",
  },
  {
    label: "Accepted",
    detail: "Application data unavailable",
  },
  {
    label: "Saved",
    detail: "Saved opportunities data unavailable",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const isProfessional =
    user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const [experienceSummary, setExperienceSummary] = useState({
    loading: true,
    count: null,
    error: "",
  });

  useEffect(() => {
    if (!isProfessional) return undefined;

    let active = true;
    api("/experiences")
      .then((experiences) => {
        if (!Array.isArray(experiences)) {
          throw new Error("The server returned an invalid experiences response.");
        }
        if (active) {
          setExperienceSummary({
            loading: false,
            count: experiences.length,
            error: "",
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setExperienceSummary({
            loading: false,
            count: null,
            error: requestError.message || "Unable to load experience data.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [isProfessional]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  if (!isProfessional) {
    return (
      <ExperiencePageLayout
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Dashboard" },
        ]}
        title="Dashboard"
      >
        <section className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-[#172744]">
            Professional dashboard unavailable
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            This dashboard is available to USER accounts with the PROFESSIONAL
            profile type.
          </p>
        </section>
      </ExperiencePageLayout>
    );
  }

  const statistics = [
    {
      label: "Total Experiences",
      value: experienceSummary.loading
        ? "..."
        : experienceSummary.count ?? "—",
      detail: "From your Experience Passport",
    },
    ...unavailableStatistics.map((statistic) => ({
      ...statistic,
      value: "—",
    })),
  ];

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/" },
        { label: "Dashboard" },
      ]}
      title={`Welcome back, ${firstName}`}
    >
      <section
        aria-label="Profile completion"
        className="mt-4 rounded-xl border border-[#e1e6ef] bg-white px-4 py-3 shadow-sm sm:px-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold text-[#172744]">
            Profile completion
          </h2>
          <span className="text-[10px] font-medium text-slate-500">
            Unavailable
          </span>
        </div>
        <div
          aria-label="Profile completion data unavailable"
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e1e6ef]"
        >
          <div className="h-full w-0 bg-[#ca8b3c]" />
        </div>
        <p className="mt-2 text-[10px] text-slate-500">
          Profile completion tracking is not available yet.
        </p>
      </section>

      {experienceSummary.error && (
        <div className="mt-4">
          <Alert>{experienceSummary.error}</Alert>
        </div>
      )}

      <section
        aria-label="Dashboard statistics"
        className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {statistics.map((statistic) => (
          <article
            key={statistic.label}
            className="min-w-0 rounded-xl border border-[#e1e6ef] bg-white px-3 py-3 shadow-sm"
          >
            <p className="text-lg font-bold leading-none text-[#14325C]">
              {statistic.value}
            </p>
            <h2 className="mt-1.5 text-[10px] font-semibold text-[#172744]">
              {statistic.label}
            </h2>
            <p className="mt-1 text-[9px] leading-4 text-slate-500">
              {statistic.detail}
            </p>
          </article>
        ))}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="recent-opportunities-heading">
          <h2
            id="recent-opportunities-heading"
            className="text-xs font-semibold text-[#172744]"
          >
            Recent opportunities
          </h2>
          <div className="mt-2 rounded-xl border border-[#e1e6ef] bg-white px-4 py-7 text-center shadow-sm">
            <p className="text-sm font-medium text-[#172744]">
              Opportunity listings are not available yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Job details and match percentages will appear here when an
              opportunities service is available.
            </p>
          </div>
        </section>

        <section aria-labelledby="recent-application-status-heading">
          <h2
            id="recent-application-status-heading"
            className="text-xs font-semibold text-[#172744]"
          >
            Recent application status
          </h2>
          <div className="mt-2 overflow-hidden rounded-xl border border-[#e1e6ef] bg-white shadow-sm">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#e1e6ef] text-[9px] uppercase text-slate-500">
                  <th scope="col" className="px-3 py-2 font-medium">
                    Position
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    colSpan={2}
                    className="px-3 py-6 text-center text-xs text-slate-500"
                  >
                    Application data is not available yet.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="mt-4">
        <Link
          to="/experiences"
          className="text-xs font-semibold text-[#14325C] underline underline-offset-2"
        >
          View Experience Passport
        </Link>
      </div>
    </ExperiencePageLayout>
  );
}
