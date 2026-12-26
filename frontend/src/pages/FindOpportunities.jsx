import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getOpenOpportunities } from "../api/opportunities";
import {
  getSavedOpportunities,
  removeSavedOpportunity,
  saveOpportunity,
} from "../api/savedOpportunities";
import OpportunityCard from "../components/opportunities/OpportunityCard";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";

export default function FindOpportunities() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isProfessional =
    user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const isSavedPage = pathname === "/opportunities/saved";
  const viewKey = `${isSavedPage ? "saved" : "open"}`;
  const [opportunities, setOpportunities] = useState([]);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [loadedView, setLoadedView] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!isProfessional) return undefined;
    let active = true;

    const load = isSavedPage
      ? getSavedOpportunities().then((items) => ({ items, savedItems: items }))
      : Promise.all([getOpenOpportunities(), getSavedOpportunities()]).then(
          ([items, savedItems]) => ({ items, savedItems }),
        );

    load
      .then(({ items, savedItems }) => {
        if (!Array.isArray(items) || !Array.isArray(savedItems)) {
          throw new Error("The server returned an invalid opportunities response.");
        }
        if (active) {
          setOpportunities(items);
          setSavedIds(new Set(savedItems.map((item) => item.opportunity_id)));
          setError("");
          setLoadedView(viewKey);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load opportunities.");
          setLoadedView(viewKey);
        }
      });

    return () => {
      active = false;
    };
  }, [isProfessional, isSavedPage, retryCount, viewKey]);

  async function handleSave(opportunity) {
    setBusyId(opportunity.id);
    setError("");
    setNotice("");
    try {
      await saveOpportunity(opportunity.id);
      setSavedIds((current) => new Set([...current, opportunity.id]));
      setNotice("Opportunity saved to your list.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save this opportunity.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(opportunity) {
    setBusyId(opportunity.id);
    setError("");
    setNotice("");
    try {
      await removeSavedOpportunity(opportunity.id);
      setSavedIds((current) => {
        const next = new Set(current);
        next.delete(opportunity.id);
        return next;
      });
      if (isSavedPage) {
        setOpportunities((current) =>
          current.filter((item) => item.opportunity_id !== opportunity.opportunity_id),
        );
      }
      setNotice("Opportunity removed from your saved list.");
    } catch (requestError) {
      setError(requestError.message || "Unable to remove this saved opportunity.");
    } finally {
      setBusyId(null);
    }
  }

  function retry() {
    setError("");
    setLoadedView("");
    setRetryCount((count) => count + 1);
  }

  const loading = isProfessional && loadedView !== viewKey;
  const title = isSavedPage ? "Saved Opportunities" : "Find Opportunities";

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: title },
      ]}
      title={title}
    >
      <div className="mt-4 flex flex-wrap gap-2 border-b border-[#e1e6ef] pb-3">
        <Link
          to="/opportunities"
          aria-current={!isSavedPage ? "page" : undefined}
          className={`rounded-md px-3 py-2 text-xs font-semibold ${!isSavedPage ? "bg-[#e4ebf6] text-[#14325C]" : "text-slate-600 hover:bg-slate-100"}`}
        >
          Find opportunities
        </Link>
        <Link
          to="/opportunities/saved"
          aria-current={isSavedPage ? "page" : undefined}
          className={`rounded-md px-3 py-2 text-xs font-semibold ${isSavedPage ? "bg-[#e4ebf6] text-[#14325C]" : "text-slate-600 hover:bg-slate-100"}`}
        >
          Saved
        </Link>
      </div>

      <section className="mt-4" aria-live="polite">
        {!isProfessional ? (
          <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#172744]">
              Professional account required
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Opportunity saving is available to PROFESSIONAL accounts.
            </p>
          </div>
        ) : (
          <>
            {notice && <div className="mb-3"><Alert type="success">{notice}</Alert></div>}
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
                Loading {isSavedPage ? "saved opportunities" : "opportunities"}...
              </div>
            ) : !error && opportunities.length === 0 ? (
              <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
                <p className="text-sm font-semibold text-[#172744]">
                  {isSavedPage ? "No saved opportunities" : "No open opportunities"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {isSavedPage
                    ? "Save opportunities you want to come back to."
                    : "New open opportunities will appear here."}
                </p>
                {isSavedPage && (
                  <Link to="/opportunities" className="mt-4 inline-flex text-xs font-semibold text-[#14325C] underline underline-offset-2">
                    Browse opportunities
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {opportunities.map((opportunity) => (
                  <OpportunityCard
                    key={opportunity.id}
                    opportunity={opportunity}
                    showDetails={!isSavedPage}
                    isSaved={isSavedPage || savedIds.has(opportunity.id)}
                    busy={busyId === opportunity.id}
                    onSave={() => void handleSave(opportunity)}
                    onRemove={() => void handleRemove(opportunity)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </ExperiencePageLayout>
  );
}
