import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getMyApplications, submitApplication } from "../api/applications";
import { getOpenOpportunities } from "../api/opportunities";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function OpportunityDetails() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const isProfessional =
    user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const [opportunity, setOpportunity] = useState(location.state?.opportunity || null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isProfessional) return undefined;
    let active = true;

    Promise.all([getOpenOpportunities(), getMyApplications()])
      .then(([opportunities, applications]) => {
        if (!Array.isArray(opportunities) || !Array.isArray(applications)) {
          throw new Error("The server returned invalid opportunity details.");
        }
        const matchingOpportunity = opportunities.find(
          (item) => String(item.id) === id,
        );
        if (active) {
          setOpportunity(matchingOpportunity || null);
          setAlreadyApplied(
            applications.some((application) => String(application.opportunity_id) === id),
          );
          setError("");
          setLoading(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load this opportunity.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, isProfessional, retryCount]);

  async function handleApply() {
    if (!opportunity || submitting || alreadyApplied) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await submitApplication(opportunity.id);
      setAlreadyApplied(true);
      setNotice("Your application was submitted successfully.");
    } catch (requestError) {
      setError(requestError.message || "Unable to submit your application.");
    } finally {
      setSubmitting(false);
    }
  }

  function retry() {
    setLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  }

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Find Opportunities", to: "/opportunities" },
        { label: "Opportunity details" },
      ]}
      title="Opportunity Details"
    >
      <section className="mt-4">
        {!isProfessional ? (
          <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#172744]">Professional account required</p>
            <p className="mt-1 text-xs text-slate-500">
              Opportunity details and applications are available to PROFESSIONAL accounts.
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-3 space-y-2">
                <Alert>{error}</Alert>
                <button type="button" onClick={retry} className="text-xs font-semibold text-[#14325C] underline underline-offset-2">
                  Try again
                </button>
              </div>
            )}
            {notice && <div className="mb-3"><Alert type="success">{notice}</Alert></div>}
            {loading ? (
              <div role="status" className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500">
                Loading opportunity details...
              </div>
            ) : !opportunity ? (
              <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
                <p className="text-sm font-semibold text-[#172744]">Opportunity unavailable</p>
                <p className="mt-1 text-xs text-slate-500">
                  This opportunity may have closed or expired.
                </p>
                <Link to="/opportunities" className="mt-4 inline-flex text-xs font-semibold text-[#14325C] underline underline-offset-2">
                  Browse open opportunities
                </Link>
              </div>
            ) : (
              <article className="rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-[#172744]">{opportunity.position}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {opportunity.location}
                      {opportunity.salary ? ` · ${opportunity.salary}` : ""}
                    </p>
                  </div>
                  {alreadyApplied ? (
                    <span className="inline-flex w-fit rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                      Application submitted
                    </span>
                  ) : (
                    <Button className="min-h-9 rounded-lg px-3.5 text-[11px]" disabled={submitting} onClick={() => void handleApply()}>
                      {submitting ? "Submitting..." : "Apply now"}
                    </Button>
                  )}
                </div>
                <dl className="mt-5 grid gap-3 border-y border-[#e1e6ef] py-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-medium text-slate-500">Required experience</dt>
                    <dd className="mt-1 text-[#172744]">{opportunity.required_experience ?? 0} years</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Application deadline</dt>
                    <dd className="mt-1 text-[#172744]">{formatDate(opportunity.deadline)}</dd>
                  </div>
                  {opportunity.required_skills && (
                    <div className="sm:col-span-2">
                      <dt className="font-medium text-slate-500">Required skills</dt>
                      <dd className="mt-1 whitespace-pre-line text-[#172744]">{opportunity.required_skills}</dd>
                    </div>
                  )}
                </dl>
                <div className="mt-4">
                  <h3 className="text-xs font-semibold text-[#172744]">About this opportunity</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {opportunity.description}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/applications" className="text-xs font-semibold text-[#14325C] underline underline-offset-2">
                    View my applications
                  </Link>
                  <Link to="/opportunities" className="text-xs font-semibold text-[#14325C] underline underline-offset-2">
                    Back to opportunities
                  </Link>
                </div>
              </article>
            )}
          </>
        )}
      </section>
    </ExperiencePageLayout>
  );
}
