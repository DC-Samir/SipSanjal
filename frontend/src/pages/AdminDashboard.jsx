import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";

const statisticCards = [
  ["Total users", "totalUsers"],
  ["Professionals", "totalProfessionals"],
  ["Employers", "totalEmployers"],
  ["Hospitality experiences", "totalExperiences"],
  ["Administrators", "totalAdministrators"],
];

const futureSections = [
  "Evidence verification",
  "Users management",
  "Opportunities management",
  "Applications management",
  "Experience management",
];

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/admin/dashboard")
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ExperiencePageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Admin Dashboard" }]}
      title="Admin Dashboard"
    >
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      {loading ? (
        <p className="mt-6 text-sm text-slate-600" role="status">Loading dashboard…</p>
      ) : !error && dashboard && (
        <>
          <section aria-label="Platform statistics" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {statisticCards.map(([label, key]) => (
              <article key={key} className="rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm">
                <p className="text-2xl font-bold text-[#14325C]">{dashboard.statistics[key].toLocaleString()}</p>
                <h2 className="mt-1 text-sm font-medium text-[#172744]">{label}</h2>
              </article>
            ))}
          </section>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <section aria-labelledby="recent-users-heading" className="rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm">
              <h2 id="recent-users-heading" className="font-semibold text-[#172744]">Recent registered users</h2>
              {dashboard.recentUsers.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">No users have registered yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {dashboard.recentUsers.map((user) => (
                    <li key={user.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                      <span><span className="block font-medium text-[#172744]">{user.name}</span><span className="text-slate-500">{user.email}</span></span>
                      <span className="text-right text-xs text-slate-500">{user.role === "USER" ? user.profile_type || "USER" : user.role}<br />{formatDate(user.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="recent-experiences-heading" className="rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm">
              <h2 id="recent-experiences-heading" className="font-semibold text-[#172744]">Recent hospitality experiences</h2>
              {dashboard.recentExperiences.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">No experiences have been added yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {dashboard.recentExperiences.map((experience) => (
                    <li key={experience.id} className="py-3 text-sm">
                      <p className="font-medium text-[#172744]">{experience.job_title} · {experience.company_name}</p>
                      <p className="mt-1 text-xs text-slate-500">{experience.user_name} · {experience.country} · {formatDate(experience.created_at)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section aria-labelledby="admin-sections-heading" className="mt-6">
            <h2 id="admin-sections-heading" className="font-semibold text-[#172744]">Admin sections</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {futureSections.map((section) => (
                section === "Users management" ? (
                  <Link key={section} to="/admin/users" className="rounded-lg border border-[#e1e6ef] bg-white px-4 py-3 text-sm font-semibold text-[#14325C] hover:bg-slate-50">
                    Manage Users
                  </Link>
                ) : (
                  <div key={section} aria-disabled="true" className="rounded-lg border border-dashed border-[#cbd5e1] bg-white px-4 py-3 text-sm text-slate-500">
                    {section} <span className="text-xs">· Coming soon</span>
                  </div>
                )
              ))}
              <Link to="/experiences" className="rounded-lg border border-[#e1e6ef] bg-white px-4 py-3 text-sm font-medium text-[#14325C] hover:bg-slate-50">Browse experiences</Link>
            </div>
          </section>
        </>
      )}
    </ExperiencePageLayout>
  );
}
