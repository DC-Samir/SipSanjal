import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { getExperienceEvidence, uploadExperienceEvidence } from "../api/evidence";

function isValidExperienceId(id) {
  const numericId = Number(id);
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(numericId);
}

function formatDate(value) {
  if (!value) return "Not provided";
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return "Not provided";

  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return "Not provided";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "long",
  }).format(date);
}

function DetailField({ label, children }) {
  return (
    <div className="rounded-lg border border-[#e1e6ef] bg-white px-4 py-3">
      <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-[#172744]">{children}</dd>
    </div>
  );
}

function ValueList({ values }) {
  if (!Array.isArray(values) || values.length === 0) {
    return <span className="text-slate-500">None listed</span>;
  }

  return (
    <ul className="flex flex-wrap gap-2">
      {values.map((value, index) => (
        <li
          key={`${value}-${index}`}
          className="rounded-full bg-[#eef2f8] px-2.5 py-1 text-xs text-[#263957]"
        >
          {value}
        </li>
      ))}
    </ul>
  );
}

export default function ViewExperience() {
  const { id } = useParams();
  const { user } = useAuth();
  const isProfessional = user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const validId = isValidExperienceId(id);
  const [result, setResult] = useState({
    id: null,
    status: "loading",
    experience: null,
    error: "",
  });
  const [evidence, setEvidence] = useState([]);
  const [evidenceError, setEvidenceError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [documentTitle, setDocumentTitle] = useState("");
  const [documentType, setDocumentType] = useState("Employment document");
  const [documentFile, setDocumentFile] = useState(null);

  useEffect(() => {
    if (!validId) return undefined;

    let active = true;
    api(`/experiences/${id}`)
      .then((experience) => {
        if (!active) return;
        if (
          !experience ||
          typeof experience !== "object" ||
          Array.isArray(experience)
        ) {
          setResult({
            id,
            status: "error",
            experience: null,
            error: "The server returned an invalid experience response.",
          });
          return;
        }
        setResult({ id, status: "success", experience, error: "" });
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 404) {
          setResult({ id, status: "not-found", experience: null, error: "" });
          return;
        }
        setResult({
          id,
          status: "error",
          experience: null,
          error: requestError.message || "Unable to load this experience.",
        });
      });

    return () => {
      active = false;
    };
  }, [id, validId]);

  useEffect(() => {
    if (!validId || !isProfessional) return undefined;
    let active = true;
    getExperienceEvidence(id)
      .then((response) => {
        if (active) setEvidence(Array.isArray(response?.data) ? response.data : []);
      })
      .catch((requestError) => {
        if (active) setEvidenceError(requestError.message || "Unable to load evidence documents.");
      });
    return () => { active = false; };
  }, [id, validId, isProfessional]);

  async function handleEvidenceUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!documentFile) {
      setEvidenceError("Choose a PDF, JPG, JPEG, or PNG document to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("document", documentFile);
    formData.append("document_title", documentTitle.trim());
    formData.append("document_type", documentType);
    setUploading(true);
    setEvidenceError("");
    setUploadMessage("");
    try {
      const response = await uploadExperienceEvidence(id, formData);
      if (!response?.data) throw new Error("The server returned an invalid upload response.");
      setEvidence((current) => [response.data, ...current]);
      setUploadMessage("Evidence uploaded and submitted for verification.");
      setDocumentTitle("");
      setDocumentFile(null);
      form.reset();
    } catch (requestError) {
      setEvidenceError(requestError.message || "Unable to upload this evidence document.");
    } finally {
      setUploading(false);
    }
  }

  const currentResult = result.id === id ? result : null;
  const status = !validId ? "not-found" : currentResult?.status || "loading";
  const experience = currentResult?.experience;
  const breadcrumbs = [
    { label: "Home", to: "/dashboard" },
    { label: "Experience Passport", to: "/experiences" },
    { label: "Experience details" },
  ];

  return (
    <ExperiencePageLayout
      breadcrumbs={breadcrumbs}
      title={experience?.job_title || "Experience details"}
      action={
        <Link
          to="/experiences"
          className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#14325C] px-3.5 text-[11px] font-semibold text-[#14325C] transition-colors hover:bg-[#eef2f8]"
        >
          Back
        </Link>
      }
    >
      {status === "loading" && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500"
        >
          Loading experience...
        </div>
      )}

      {status === "not-found" && (
        <section className="mt-4 rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
          <h2 className="text-base font-semibold text-[#172744]">
            Experience not found
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            This experience does not exist or is not available to your account.
          </p>
          <Link
            to="/experiences"
            className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg bg-[#14325C] px-4 text-sm font-semibold text-white hover:bg-[#102947]"
          >
            Back to Experience Passport
          </Link>
        </section>
      )}

      {status === "error" && (
        <div className="mt-4">
          <Alert>{currentResult?.error}</Alert>
        </div>
      )}

      {status === "success" && experience && (
        <>
        <section className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-6">
          <div className="border-b border-[#e1e6ef] pb-4">
            <h2 className="text-lg font-bold text-[#172744]">
              {experience.job_title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {experience.company_name}
            </p>
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <DetailField label="Department">
              {experience.department || "Not provided"}
            </DetailField>
            <DetailField label="Country">
              {experience.country || "Not provided"}
            </DetailField>
            <DetailField label="Start date">
              {formatDate(experience.start_date)}
            </DetailField>
            <DetailField label="End date">
              {formatDate(experience.end_date)}
            </DetailField>
            <DetailField label="Currently working">
              {experience.currently_working ? "Yes" : "No"}
            </DetailField>
            <div className="rounded-lg border border-[#e1e6ef] bg-white px-4 py-3 sm:col-span-2">
              <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Responsibilities
              </dt>
              <dd className="mt-1 whitespace-pre-line text-sm leading-6 text-[#172744]">
                {experience.responsibilities || "Not provided"}
              </dd>
            </div>
            <div className="rounded-lg border border-[#e1e6ef] bg-white px-4 py-3 sm:col-span-2">
              <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Skills
              </dt>
              <dd className="mt-2">
                <ValueList values={experience.skills} />
              </dd>
            </div>
            <div className="rounded-lg border border-[#e1e6ef] bg-white px-4 py-3 sm:col-span-2">
              <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Certifications
              </dt>
              <dd className="mt-2">
                <ValueList values={experience.certifications} />
              </dd>
            </div>
          </dl>
        </section>
        {isProfessional && (
          <section aria-labelledby="experience-evidence-heading" className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-6">
            <h2 id="experience-evidence-heading" className="text-base font-semibold text-[#172744]">Evidence documents</h2>
            <p className="mt-1 text-xs text-slate-600">Upload a PDF, JPG, JPEG, or PNG file up to 10 MB.</p>
            {evidenceError && <div className="mt-3"><Alert>{evidenceError}</Alert></div>}
            {uploadMessage && <div className="mt-3"><Alert type="success">{uploadMessage}</Alert></div>}
            <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={handleEvidenceUpload}>
              <label className="text-xs font-medium text-slate-600">
                Document title
                <input
                  required
                  maxLength={200}
                  value={documentTitle}
                  onChange={(event) => setDocumentTitle(event.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                  placeholder="For example, Food safety certificate"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Evidence type
                <select
                  value={documentType}
                  onChange={(event) => setDocumentType(event.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                >
                  <option>Employment document</option>
                  <option>Certificate</option>
                  <option>Reference letter</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="text-xs font-medium text-slate-600 sm:col-span-2">
                Document file
                <input
                  required
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(event) => setDocumentFile(event.target.files?.[0] || null)}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                />
              </label>
              <div className="sm:col-span-2">
                <button type="submit" disabled={uploading} className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#14325C] px-4 text-xs font-semibold text-white hover:bg-[#102947] disabled:cursor-not-allowed disabled:opacity-60">
                  {uploading ? "Uploading..." : "Upload evidence"}
                </button>
              </div>
            </form>
            <div className="mt-5 border-t border-[#e1e6ef] pt-4">
              <h3 className="text-xs font-semibold text-[#172744]">Submitted evidence</h3>
              {evidence.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No evidence has been submitted for this experience.</p>
              ) : (
                <ul className="mt-2 divide-y divide-slate-100">
                  {evidence.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                      <span className="font-medium text-[#172744]">{item.document_title} <span className="font-normal text-slate-500">· {item.document_type}</span></span>
                      <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${item.verification_status === "VERIFIED" ? "bg-emerald-50 text-emerald-700" : item.verification_status === "REJECTED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
                        {item.verification_status === "VERIFIED" ? "Verified" : item.verification_status === "REJECTED" ? "Rejected" : "Pending"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
        </>
      )}
    </ExperiencePageLayout>
  );
}
