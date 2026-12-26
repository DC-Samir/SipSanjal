import { useCallback, useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import CredentialForm from "../components/credentials/CredentialForm";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import {
  createCredential,
  deleteCredential,
  getCredential,
  getCredentials,
  updateCredential,
} from "../api/credentials";
import { useAuth } from "../hooks/useAuth";

function formatDate(value) {
  if (!value) return "No expiry date";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getCredentialStatus(credential) {
  if (!credential.expiry_date) return "No expiry";
  const expiry = new Date(`${String(credential.expiry_date).slice(0, 10)}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return expiry < today ? "Expired" : "Current";
}

export default function SkillsCertifications() {
  const { user } = useAuth();
  const isProfessional =
    user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formCredential, setFormCredential] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [viewCredential, setViewCredential] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");

  const loadCredentials = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCredentials();
      if (!Array.isArray(data)) {
        throw new Error("The server returned an invalid credentials response.");
      }
      setCredentials(data);
    } catch (requestError) {
      setError(requestError.message || "Unable to load credentials.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCredentials()
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("The server returned an invalid credentials response.");
        }
        if (active) {
          setCredentials(data);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load credentials.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function openAddForm() {
    setFormCredential(null);
    setFormError("");
    setFormOpen(true);
    setNotice("");
  }

  function openEditForm(credential) {
    setFormCredential(credential);
    setFormError("");
    setFormOpen(true);
    setNotice("");
    setViewCredential(null);
  }

  async function handleSave(values) {
    setSaving(true);
    setFormError("");
    try {
      if (formCredential) {
        await updateCredential(formCredential.id, values);
        setNotice("Credential updated successfully.");
      } else {
        await createCredential(values);
        setNotice("Credential added successfully.");
      }
      setFormOpen(false);
      setFormCredential(null);
      await loadCredentials();
    } catch (requestError) {
      setFormError(requestError.message || "Unable to save this credential.");
    } finally {
      setSaving(false);
    }
  }

  async function handleView(credential) {
    setViewCredential(null);
    setViewError("");
    setViewLoading(true);
    try {
      setViewCredential(await getCredential(credential.id));
    } catch (requestError) {
      setViewError(requestError.message || "Unable to load credential details.");
    } finally {
      setViewLoading(false);
    }
  }

  async function handleDelete(credential) {
    const confirmed = window.confirm(
      `Delete “${credential.credential_name}” from your credentials?`,
    );
    if (!confirmed) return;

    setDeletingId(credential.id);
    setError("");
    setNotice("");
    try {
      await deleteCredential(credential.id);
      setCredentials((current) => current.filter((item) => item.id !== credential.id));
      if (viewCredential?.id === credential.id) setViewCredential(null);
      setNotice("Credential deleted successfully.");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete this credential.");
    } finally {
      setDeletingId(null);
    }
  }

  const title = isProfessional ? "Skills & Certifications" : "Professional Credentials";

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Skills & Certifications" },
      ]}
      title={title}
      action={isProfessional && !formOpen ? (
        <Button className="min-h-9 rounded-lg px-3.5 text-[11px]" onClick={openAddForm}>
          + Add credential
        </Button>
      ) : null}
    >
      <section className="mt-4" aria-labelledby="credentials-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="credentials-heading" className="text-sm font-semibold text-[#172744]">
              {isProfessional ? "Your credentials" : "Credentials"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Certificates, licenses and professional training.
            </p>
          </div>
          {!isProfessional && (
            <p className="text-xs text-slate-500">Read-only access</p>
          )}
        </div>

        {notice && <div className="mb-3"><Alert type="success">{notice}</Alert></div>}
        {error && (
          <div className="mb-3 space-y-2">
            <Alert>{error}</Alert>
            <button
              type="button"
              onClick={() => void loadCredentials()}
              className="text-xs font-semibold text-[#14325C] underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {formOpen && isProfessional && (
          <section className="mb-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5">
            <h3 className="mb-4 text-sm font-semibold text-[#172744]">
              {formCredential ? "Edit credential" : "Add a credential"}
            </h3>
            <CredentialForm
              key={formCredential?.id || "new-credential"}
              credential={formCredential}
              saving={saving}
              error={formError}
              onCancel={() => {
                setFormOpen(false);
                setFormCredential(null);
                setFormError("");
              }}
              onSubmit={handleSave}
            />
          </section>
        )}

        {(viewLoading || viewError || viewCredential) && (
          <section className="mb-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#172744]">Credential details</h3>
              <button
                type="button"
                onClick={() => {
                  setViewCredential(null);
                  setViewError("");
                }}
                className="text-xs font-semibold text-[#14325C] underline underline-offset-2"
              >
                Close
              </button>
            </div>
            {viewLoading && <p className="mt-3 text-sm text-slate-500">Loading credential...</p>}
            {viewError && <div className="mt-3"><Alert>{viewError}</Alert></div>}
            {viewCredential && (
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <p><span className="font-medium text-slate-500">Name</span><br />{viewCredential.credential_name}</p>
                <p><span className="font-medium text-slate-500">Issued by</span><br />{viewCredential.issuing_organization}</p>
                <p><span className="font-medium text-slate-500">Issue date</span><br />{formatDate(viewCredential.issue_date)}</p>
                <p><span className="font-medium text-slate-500">Expiry date</span><br />{formatDate(viewCredential.expiry_date)}</p>
                {viewCredential.credential_id && <p><span className="font-medium text-slate-500">Credential ID</span><br />{viewCredential.credential_id}</p>}
                {viewCredential.credential_url && (
                  <p className="min-w-0">
                    <span className="font-medium text-slate-500">Credential URL</span><br />
                    <a href={viewCredential.credential_url} target="_blank" rel="noreferrer" className="break-all font-medium text-[#14325C] underline underline-offset-2">
                      Open credential
                    </a>
                  </p>
                )}
                {viewCredential.description && <p className="whitespace-pre-line sm:col-span-2">{viewCredential.description}</p>}
              </div>
            )}
          </section>
        )}

        {loading ? (
          <div role="status" className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500">
            Loading credentials...
          </div>
        ) : !error && credentials.length === 0 ? (
          <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#172744]">No credentials yet</p>
            <p className="mt-1 text-xs text-slate-500">
              {isProfessional
                ? "Add a certificate, license or course to your professional profile."
                : "No professional credentials are available yet."}
            </p>
            {isProfessional && (
              <Button className="mt-4 min-h-9 rounded-lg px-3.5 text-[11px]" onClick={openAddForm}>
                Add your first credential
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {credentials.map((credential) => {
              const status = getCredentialStatus(credential);
              return (
                <article key={credential.id} className="min-w-0 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#172744]">{credential.credential_name}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${status === "Expired" ? "bg-rose-50 text-rose-700" : status === "Current" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{credential.issuing_organization}</p>
                      <p className="mt-2 text-[11px] text-slate-500">
                        Issued {formatDate(credential.issue_date)}
                        {credential.expiry_date ? ` · Expires ${formatDate(credential.expiry_date)}` : " · No expiry date"}
                      </p>
                      {credential.description && (
                        <p className="mt-2 line-clamp-2 whitespace-pre-line text-xs leading-5 text-slate-600">
                          {credential.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                      <button type="button" onClick={() => void handleView(credential)} className="inline-flex min-h-8 items-center justify-center rounded-md border border-[#e1e6ef] px-3 text-[10px] font-semibold text-[#17345d] hover:bg-[#f5f7fb]">
                        View
                      </button>
                      {isProfessional && (
                        <>
                          <button type="button" onClick={() => openEditForm(credential)} className="inline-flex min-h-8 items-center justify-center rounded-md border border-[#e1e6ef] px-3 text-[10px] font-semibold text-[#17345d] hover:bg-[#f5f7fb]">
                            Edit
                          </button>
                          <button type="button" disabled={deletingId === credential.id} onClick={() => void handleDelete(credential)} className="inline-flex min-h-8 items-center justify-center rounded-md border border-red-200 px-3 text-[10px] font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60">
                            {deletingId === credential.id ? "Deleting..." : "Delete"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </ExperiencePageLayout>
  );
}
