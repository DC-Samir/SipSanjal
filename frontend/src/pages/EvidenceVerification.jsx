import { useEffect, useState } from "react";
import { getEvidence, getEvidenceById, updateEvidenceVerification } from "../api/evidence";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function StatusBadge({ status }) {
  const styles = {
    PENDING: "bg-amber-50 text-amber-700",
    VERIFIED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-rose-50 text-rose-700",
  };
  const labels = { PENDING: "Pending", VERIFIED: "Verified", REJECTED: "Rejected" };
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${styles[status] || "bg-slate-100 text-slate-600"}`}>
      {labels[status] || "Unknown"}
    </span>
  );
}

function EvidenceDetails({ evidence, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-details-title"
        className="w-full max-w-lg rounded-xl border border-[#e1e6ef] bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="evidence-details-title" className="text-lg font-semibold text-[#172744]">Evidence details</h2>
          <Button type="button" variant="ghost" className="min-h-9 px-3 text-sm" onClick={onClose}>Close</Button>
        </div>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            ["Professional", evidence.professional_name || `Professional #${evidence.user_id}`],
            ["Experience", evidence.job_title || `Experience #${evidence.experience_id}`],
            ["Company", evidence.company_name || "Not available"],
            ["Evidence title", evidence.document_title],
            ["Evidence type", evidence.document_type],
            ["Submitted", formatDate(evidence.created_at)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-1 break-words text-sm text-[#172744]">{value || "Not available"}</dd>
            </div>
          ))}
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</dt>
            <dd className="mt-1"><StatusBadge status={evidence.verification_status} /></dd>
          </div>
          {evidence.admin_remarks && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Review remarks</dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm text-[#172744]">{evidence.admin_remarks}</dd>
            </div>
          )}
        </dl>
        <p className="mt-5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
          The evidence record is available, but the current backend does not provide a document preview or download.
        </p>
      </section>
    </div>
  );
}

export default function EvidenceVerification() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [viewLoadingId, setViewLoadingId] = useState(null);

  async function loadEvidence() {
    setLoading(true);
    setError("");
    try {
      const response = await getEvidence();
      if (!Array.isArray(response?.data)) throw new Error("The server returned an invalid evidence response.");
      setRecords(response.data);
    } catch (requestError) {
      setError(requestError.message || "Unable to load evidence records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    getEvidence()
      .then((response) => {
        if (!Array.isArray(response?.data)) throw new Error("The server returned an invalid evidence response.");
        if (active) setRecords(response.data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load evidence records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function handleView(id) {
    setViewLoadingId(id);
    setError("");
    try {
      const response = await getEvidenceById(id);
      setSelectedEvidence(response.data);
    } catch (requestError) {
      setError(requestError.message || "Unable to load evidence details.");
    } finally {
      setViewLoadingId(null);
    }
  }

  async function handleDecision(record, status) {
    setBusyId(record.id);
    setError("");
    try {
      const response = await updateEvidenceVerification(record.id, status);
      // Keep the table in sync with the saved server record.
      setRecords((current) => current.map((item) => item.id === record.id ? { ...item, ...response.data } : item));
      if (selectedEvidence?.id === record.id) {
        setSelectedEvidence((current) => ({ ...current, ...response.data }));
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to update evidence status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminPageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Evidence verification" }]}
      title="Evidence verification"
    >
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      {error && records.length === 0 && !loading && (
        <button type="button" onClick={loadEvidence} className="mt-3 text-sm font-semibold text-[#14325C] underline underline-offset-2">
          Try again
        </button>
      )}
      <section aria-label="Submitted evidence" className="mt-4 overflow-hidden rounded-lg border border-[#e1e6ef] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e1e6ef] bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-3 py-3 font-medium">Professional</th>
                <th scope="col" className="px-3 py-3 font-medium">Experience</th>
                <th scope="col" className="px-3 py-3 font-medium">Evidence type</th>
                <th scope="col" className="px-3 py-3 font-medium">Submitted</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="px-3 py-8 text-center text-slate-500" role="status">Loading evidence...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan="6" className="px-3 py-8 text-center text-slate-500">No evidence records have been submitted.</td></tr>
              ) : records.map((record) => (
                <tr key={record.id} className="border-b border-[#e1e6ef] last:border-b-0">
                  <td className="px-3 py-3 font-medium text-[#172744]">{record.professional_name || `Professional #${record.user_id}`}</td>
                  <td className="px-3 py-3 text-slate-600">
                    <span className="block">{record.job_title || `Experience #${record.experience_id}`}</span>
                    {record.company_name && <span className="mt-0.5 block text-[10px] text-slate-500">{record.company_name}</span>}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{record.document_type || record.document_title}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDate(record.created_at)}</td>
                  <td className="px-3 py-3"><StatusBadge status={record.verification_status} /></td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button type="button" variant="ghost" className="min-h-7 px-2 text-[10px]" disabled={viewLoadingId === record.id} onClick={() => handleView(record.id)}>
                        {viewLoadingId === record.id ? "Loading" : "View"}
                      </Button>
                      {record.verification_status === "PENDING" && <>
                        <Button type="button" className="min-h-7 px-2 text-[10px]" disabled={busyId === record.id} onClick={() => handleDecision(record, "VERIFIED")}>Verify</Button>
                        <Button type="button" variant="ghost" className="min-h-7 px-2 text-[10px] text-rose-700 hover:bg-rose-50" disabled={busyId === record.id} onClick={() => handleDecision(record, "REJECTED")}>Reject</Button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {selectedEvidence && <EvidenceDetails evidence={selectedEvidence} onClose={() => setSelectedEvidence(null)} />}
    </AdminPageLayout>
  );
}
