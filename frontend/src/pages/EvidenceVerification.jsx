import { useEffect, useState } from "react";
import {
  downloadEvidenceDocument,
  getEvidence,
  getEvidenceById,
  getEvidenceDocument,
  updateEvidenceVerification,
} from "../api/evidence";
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

function getDocumentExtension(contentType) {
  return {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
  }[contentType];
}

function EvidenceDetails({ evidence, onClose }) {
  const [preview, setPreview] = useState({ status: "loading", url: "", type: "" });
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    let active = true;
    let previewUrl;

    getEvidenceDocument(evidence.id)
      .then((blob) => {
        if (!active) return;
        const extension = getDocumentExtension(blob.type);
        if (!extension) throw new Error("This evidence document format cannot be previewed.");
        previewUrl = URL.createObjectURL(blob);
        setPreview({ status: "ready", url: previewUrl, type: blob.type });
      })
      .catch((error) => {
        if (active) setPreview({ status: "error", url: "", type: "", message: error.message || "Unable to load the document preview." });
      });

    return () => {
      active = false;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [evidence.id]);

  async function handleDownload() {
    setDownloading(true);
    setDownloadError("");
    try {
      const blob = await downloadEvidenceDocument(evidence.id);
      const extension = getDocumentExtension(blob.type);
      if (!extension) throw new Error("This evidence document format cannot be downloaded.");
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `evidence-${evidence.id}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      setDownloadError(error.message || "Unable to download the evidence document.");
    } finally {
      setDownloading(false);
    }
  }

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
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#e1e6ef] bg-white p-5 shadow-xl sm:p-6"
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
        <section className="mt-5 border-t border-[#e1e6ef] pt-4" aria-label="Evidence document">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[#172744]">Document</h3>
            <Button type="button" variant="outline" className="min-h-8 px-3 text-xs" disabled={downloading} onClick={handleDownload}>
              {downloading ? "Preparing download..." : "Download document"}
            </Button>
          </div>
          {downloadError && <div className="mt-3"><Alert>{downloadError}</Alert></div>}
          {preview.status === "loading" ? (
            <p className="mt-4 rounded-lg bg-slate-50 px-3 py-8 text-center text-sm text-slate-500" role="status">Loading document preview...</p>
          ) : preview.status === "error" ? (
            <div className="mt-4"><Alert>{preview.message}</Alert></div>
          ) : preview.type === "application/pdf" ? (
            <iframe title={`${evidence.document_title} preview`} src={preview.url} className="mt-4 h-[60vh] w-full rounded-lg border border-[#e1e6ef]" />
          ) : (
            <div className="mt-4 flex max-h-[60vh] justify-center overflow-auto rounded-lg border border-[#e1e6ef] bg-slate-50 p-2">
              <img src={preview.url} alt={evidence.document_title} className="h-auto max-w-full object-contain" />
            </div>
          )}
        </section>
      </section>
    </div>
  );
}

export default function EvidenceVerification() {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [viewLoadingId, setViewLoadingId] = useState(null);

  useEffect(() => {
    let active = true;
    getEvidence({ page, limit: PAGE_SIZE })
      .then((response) => {
        if (!Array.isArray(response?.data) || !response?.pagination) {
          throw new Error("The server returned an invalid evidence response.");
        }
        if (page > response.pagination.totalPages) {
          setPage(Math.max(response.pagination.totalPages, 1));
          return;
        }
        if (active) {
          setRecords(response.data);
          setPagination(response.pagination);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load evidence records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, reloadKey]);

  function retryLoadEvidence() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  function changePage(nextPage) {
    setLoading(true);
    setError("");
    setRecords([]);
    setPage(nextPage);
  }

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
        <button type="button" onClick={retryLoadEvidence} className="mt-3 text-sm font-semibold text-[#14325C] underline underline-offset-2">
          Try again
        </button>
      )}
      {!loading && !error && (
        <p className="mt-3 text-xs text-slate-500" aria-live="polite">
          {pagination.total.toLocaleString()} {pagination.total === 1 ? "record" : "records"}
        </p>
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
      <nav aria-label="Evidence list pagination" className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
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
      {selectedEvidence && <EvidenceDetails evidence={selectedEvidence} onClose={() => setSelectedEvidence(null)} />}
    </AdminPageLayout>
  );
}
