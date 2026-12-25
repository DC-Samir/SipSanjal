import { useEffect, useState } from "react";
import {
  getAdminApplicationById,
  getAdminApplications,
  updateAdminApplicationStatus,
} from "../api/applications";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";

const statusOptions = ["SUBMITTED", "IN_REVIEW", "ACCEPTED", "REJECTED"];
const statusLabels = {
  SUBMITTED: "Submitted",
  IN_REVIEW: "In review",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function StatusBadge({ status }) {
  const styles = {
    SUBMITTED: "bg-amber-50 text-amber-700",
    IN_REVIEW: "bg-blue-50 text-blue-700",
    ACCEPTED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-rose-50 text-rose-700",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${styles[status] || "bg-slate-100 text-slate-600"}`}>
      {statusLabels[status] || "Unknown"}
    </span>
  );
}

function DetailValue({ label, children }) {
  return (
    <div>
      <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm text-[#172744]">{children || "Not available"}</dd>
    </div>
  );
}

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [statusDraft, setStatusDraft] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminApplications({ search, status, page, pageSize: pagination.pageSize })
      .then((response) => {
        if (!Array.isArray(response?.data) || !response?.pagination) {
          throw new Error("The server returned an invalid applications response.");
        }
        if (!active) return;
        setApplications(response.data);
        setPagination(response.pagination);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load applications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [search, status, page, reloadKey, pagination.pageSize]);

  function handleSearch(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    setPage(1);
    setSearch(searchInput.trim());
    setReloadKey((key) => key + 1);
  }

  function handleStatusFilterChange(event) {
    setLoading(true);
    setError("");
    setNotice("");
    setPage(1);
    setStatus(event.target.value);
  }

  async function handleView(applicationId) {
    setSelectedId(applicationId);
    setDetails(null);
    setDetailsError("");
    setDetailsLoading(true);
    try {
      const response = await getAdminApplicationById(applicationId);
      setDetails(response.data);
      setStatusDraft(response.data.status);
    } catch (requestError) {
      setDetailsError(requestError.message || "Unable to load application details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleStatusUpdate() {
    if (!details || !statusOptions.includes(statusDraft)) return;
    setSavingStatus(true);
    setDetailsError("");
    setNotice("");
    try {
      const response = await updateAdminApplicationStatus(details.id, statusDraft);
      setDetails((current) => ({ ...current, ...response.data }));
      setLoading(true);
      setReloadKey((key) => key + 1);
      setNotice("Application status updated.");
    } catch (requestError) {
      setDetailsError(requestError.message || "Unable to update application status.");
    } finally {
      setSavingStatus(false);
    }
  }

  function changePage(nextPage) {
    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  return (
    <AdminPageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Applications" }]}
      title="Applications"
    >
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      {notice && <div className="mt-4"><Alert type="success">{notice}</Alert></div>}

      <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2 rounded-lg border border-[#e1e6ef] bg-white p-3 sm:flex-row sm:items-end">
        <label htmlFor="admin-application-search" className="min-w-0 flex-1 text-[10px] font-medium text-slate-600">
          Search applicant name, email, or opportunity
          <input
            id="admin-application-search"
            type="search"
            maxLength={100}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search applications"
            className="mt-1.5 min-h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <label htmlFor="admin-application-status" className="text-[10px] font-medium text-slate-600 sm:w-44">
          Status
          <select
            id="admin-application-status"
            value={status}
            onChange={handleStatusFilterChange}
            className="mt-1.5 min-h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          >
            <option value="ALL">All statuses</option>
            {statusOptions.map((option) => <option key={option} value={option}>{statusLabels[option]}</option>)}
          </select>
        </label>
        <Button type="submit" className="min-h-9 px-4 text-xs">Search</Button>
      </form>

      <section aria-label="Applications" className="mt-3 overflow-hidden rounded-lg border border-[#e1e6ef] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e1e6ef] bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-3 py-3 font-medium">Applicant</th>
                <th scope="col" className="px-3 py-3 font-medium">Opportunity</th>
                <th scope="col" className="px-3 py-3 font-medium">Applied</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-3 py-8 text-center text-slate-500" role="status">Loading applications...</td></tr>
              ) : applications.length === 0 ? (
                <tr><td colSpan="5" className="px-3 py-8 text-center text-slate-500">No applications match these filters.</td></tr>
              ) : applications.map((application) => (
                <tr key={application.id} className="border-b border-[#e1e6ef] last:border-b-0">
                  <td className="px-3 py-3 font-medium text-[#172744]">
                    <span className="block">{application.applicant_name}</span>
                    <span className="mt-0.5 block text-[10px] font-normal text-slate-500">{application.applicant_email}</span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{application.opportunity_title}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDate(application.applied_at)}</td>
                  <td className="px-3 py-3"><StatusBadge status={application.status} /></td>
                  <td className="px-3 py-3">
                    <Button type="button" variant="ghost" className="min-h-7 px-2 text-[10px]" disabled={detailsLoading} onClick={() => handleView(application.id)}>
                      {selectedId === application.id && detailsLoading ? "Loading" : "View"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>{pagination.total} {pagination.total === 1 ? "application" : "applications"}</span>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" className="min-h-8 px-3 text-xs" disabled={loading || page <= 1} onClick={() => changePage(page - 1)}>Previous</Button>
          <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span>
          <Button type="button" variant="outline" className="min-h-8 px-3 text-xs" disabled={loading || page >= pagination.totalPages} onClick={() => changePage(page + 1)}>Next</Button>
        </div>
      </div>

      {error && !loading && (
        <button type="button" onClick={() => { setLoading(true); setError(""); setReloadKey((key) => key + 1); }} className="mt-3 text-sm font-semibold text-[#14325C] underline underline-offset-2">
          Try again
        </button>
      )}

      {selectedId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="application-details-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#e1e6ef] bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <h2 id="application-details-title" className="text-lg font-semibold text-[#172744]">Application details</h2>
              <Button type="button" variant="ghost" className="min-h-9 px-3 text-sm" onClick={() => setSelectedId(null)}>Close</Button>
            </div>
            {detailsLoading ? (
              <p className="mt-5 text-sm text-slate-500" role="status">Loading application details...</p>
            ) : detailsError && !details ? (
              <div className="mt-4"><Alert>{detailsError}</Alert></div>
            ) : details ? (
              <>
                {detailsError && <div className="mt-4"><Alert>{detailsError}</Alert></div>}
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <DetailValue label="Applicant">{details.applicant_name}</DetailValue>
                  <DetailValue label="Applicant email">{details.applicant_email}</DetailValue>
                  <DetailValue label="Opportunity">{details.opportunity_title}</DetailValue>
                  <DetailValue label="Location">{details.opportunity_location}</DetailValue>
                  <DetailValue label="Employer">{details.employer_name}</DetailValue>
                  <DetailValue label="Employer email">{details.employer_email}</DetailValue>
                  <DetailValue label="Applied">{formatDate(details.applied_at)}</DetailValue>
                  <DetailValue label="Opportunity deadline">{formatDate(details.opportunity_deadline)}</DetailValue>
                  <div className="sm:col-span-2">
                    <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Opportunity description</dt>
                    <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#172744]">{details.opportunity_description || "Not available"}</dd>
                  </div>
                </dl>
                <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-[#e1e6ef] pt-4">
                  <label htmlFor="application-status-edit" className="text-xs font-medium text-slate-600">
                    Application status
                    <select id="application-status-edit" value={statusDraft} onChange={(event) => setStatusDraft(event.target.value)} className="mt-1.5 min-h-9 rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100">
                      {statusOptions.map((option) => <option key={option} value={option}>{statusLabels[option]}</option>)}
                    </select>
                  </label>
                  <Button type="button" className="min-h-9 px-4 text-xs" disabled={savingStatus || statusDraft === details.status} onClick={handleStatusUpdate}>
                    {savingStatus ? "Saving..." : "Update status"}
                  </Button>
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </AdminPageLayout>
  );
}
