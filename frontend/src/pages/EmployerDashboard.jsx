import { Link } from "react-router-dom";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import { useAuth } from "../hooks/useAuth";

export default function EmployerDashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  return (
    <ExperiencePageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Dashboard" }]}
      title={`Welcome back, ${firstName}`}
    >
      <section className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-[#172744]">
          Find hospitality talent
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review professional profiles or manage the opportunities your organization has posted.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/professionals"
            className="rounded-md bg-[#14325C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1c467b]"
          >
            Browse professionals
          </Link>
          <Link
            to="/employer/opportunities"
            className="rounded-md border border-[#e1e6ef] px-3 py-2 text-xs font-semibold text-[#14325C] hover:bg-slate-50"
          >
            Manage opportunities
          </Link>
        </div>
      </section>
    </ExperiencePageLayout>
  );
}
