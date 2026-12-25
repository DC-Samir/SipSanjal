import { useEffect, useState } from "react";
import {
  deleteAdminOpportunity,
  getAdminOpportunities,
  updateAdminOpportunityStatus,
} from "../api/opportunities";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";

const PAGE_SIZE = 10;

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function StatusBadge({ status }) {
  const styles = {
    OPEN: "bg-emerald-50 text-emerald-700",
    CLOSED: "bg-slate-100 text-slate-600",
    EXPIRED: "bg-amber-50 text-amber-700",
  };
  const labels = { OPEN: "Open", CLOSED: "Closed", EXPIRED: "Expired" };
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${styles[status] || "bg-slate-100 text-slate-600"}`}>
      {labels[status] || "Unknown"}
    </span>
  );
}

export default function AdminOpportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    let redirectingToValidPage = false;
    getAdminOpportunities({ search, status, page, limit: PAGE_SIZE })
      .then((response) => {
        if (!Array.isArray(response?.data) || !response?.pagination) {
          throw new Error("The server returned an invalid opportunities response.");
        }
        if (active && page > response.pagination.totalPages) {
          const correctedPage = Math.max(response.pagination.totalPages, 1);
          if (correctedPage !== page) {
            redirectingToValidPage = true;
            setPage(correctedPage);
            return;
          }
        }
        if (active) {
          setOpportunities(response.data);
          setPagination(response.pagination);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load opportunities.");
      })
      .finally(() => {
        if (active && !redirectingToValidPage) setLoading(false);
      });
    return () => { active = false; };
  }, [search, status, page, reloadKey]);

  function handleSearch(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    setOpportunities([]);
    setPage(1);
    setSearch(searchInput.trim());
    setReloadKey((key) => key + 1);
  }

  function handleStatusFilterChange(event) {
    setLoading(true);
    setError("");
    setNotice("");
    setOpportunities([]);
    setPage(1);
    setStatus(event.target.value);
  }

  async function handleStatusChange(opportunity) {
    const nextStatus = opportunity.status === "OPEN" ? "CLOSED" : "OPEN";
    setBusyId(opportunity.id);
    setError("");
    setNotice("");
    try {
      await updateAdminOpportunityStatus(opportunity.id, nextStatus);
      setNotice(`Opportunity ${nextStatus === "CLOSED" ? "closed" : "reopened"}.`);
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to update this opportunity.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(opportunity) {
    if (!window.confirm(`Delete the ${opportunity.position} opportunity?`)) return;
    setBusyId(opportunity.id);
    setError("");
    setNotice("");
    try {
      await deleteAdminOpportunity(opportunity.id);
      setNotice("Opportunity deleted.");
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to delete this opportunity.");
    } finally {
      setBusyId(null);
    }
  }

  function changePage(nextPage) {
    setLoading(true);
    setError("");
    setOpportunities([]);
    setPage(nextPage);
  }

  return (
    <AdminPageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Opportunities" }]}
      title="Opportunities"
    >
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      {notice && <div className="mt-4"><Alert type="success">{notice}</Alert></div>}

      {!loading && !error && (
        <p className="mt-3 text-xs text-slate-500" aria-live="polite">
          {pagination.total.toLocaleString()} {pagination.total === 1 ? "opportunity" : "opportunities"}
        </p>
      )}

      <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2 rounded-lg border border-[#e1e6ef] bg-white p-3 sm:flex-row sm:items-end">
        <label htmlFor="admin-opportunity-search" className="min-w-0 flex-1 text-[10px] font-medium text-slate-600">
          Search title, employer, or location
          <input
            id="admin-opportunity-search"
            type="search"
            maxLength={100}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search opportunities"
            className="mt-1.5 min-h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <label htmlFor="admin-opportunity-status" className="text-[10px] font-medium text-slate-600 sm:w-40">
          Status
          <select
            id="admin-opportunity-status"
            value={status}
            onChange={handleStatusFilterChange}
            className="mt-1.5 min-h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          >
            <option value="ALL">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </label>
        <Button type="submit" className="min-h-9 px-4 text-xs">Search</Button>
      </form>

      <section aria-label="Opportunities" className="mt-3 overflow-hidden rounded-lg border border-[#e1e6ef] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e1e6ef] bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-3 py-3 font-medium">Opportunity</th>
                <th scope="col" className="px-3 py-3 font-medium">Employer</th>
                <th scope="col" className="px-3 py-3 font-medium">Location</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Deadline</th>
                <th scope="col" className="px-3 py-3 font-medium">Posted</th>
                <th scope="col" className="px-3 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="px-3 py-8 text-center text-slate-500" role="status">Loading opportunities...</td></tr>
              ) : opportunities.length === 0 ? (
                <tr><td colSpan="7" className="px-3 py-8 text-center text-slate-500">No opportunities match these filters.</td></tr>
              ) : opportunities.map((opportunity) => (
                <tr key={opportunity.id} className="border-b border-[#e1e6ef] last:border-b-0">
                  <td className="max-w-64 px-3 py-3 font-medium text-[#172744]">{opportunity.position}</td>
                  <td className="px-3 py-3 text-slate-600">
                    <span className="block">{opportunity.employer_name || `Employer #${opportunity.employer_id}`}</span>
                    {opportunity.employer_email && <span className="mt-0.5 block text-[10px] text-slate-500">{opportunity.employer_email}</span>}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{opportunity.location}</td>
                  <td className="px-3 py-3"><StatusBadge status={opportunity.display_status} /></td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDate(opportunity.deadline)}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDate(opportunity.created_at)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-7 px-2 text-[10px]"
                        disabled={busyId === opportunity.id}
                        onClick={() => handleStatusChange(opportunity)}
                      >
                        {opportunity.status === "OPEN" ? "Close" : "Reopen"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-7 px-2 text-[10px] text-rose-700 hover:bg-rose-50"
                        disabled={busyId === opportunity.id}
                        onClick={() => handleDelete(opportunity)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <nav aria-label="Opportunity list pagination" className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-8 px-3 text-xs"
            disabled={loading || page <= 1}
            onClick={() => changePage(page - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-8 px-3 text-xs"
            disabled={loading || page >= pagination.totalPages}
            onClick={() => changePage(page + 1)}
          >
            Next
          </Button>
        </div>
      </nav>
      {error && !loading && (
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            setReloadKey((key) => key + 1);
          }}
          className="mt-3 text-sm font-semibold text-[#14325C] underline underline-offset-2"
        >
          Try again
        </button>
      )}
    </AdminPageLayout>
  );
}
