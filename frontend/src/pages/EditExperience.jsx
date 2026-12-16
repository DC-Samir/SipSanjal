import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import ExperienceForm from "../components/ExperienceForm";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";

function isValidExperienceId(id) {
  const numericId = Number(id);
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(numericId);
}

export default function EditExperience() {
  const { id } = useParams();
  const navigate = useNavigate();
  const validId = isValidExperienceId(id);
  const [result, setResult] = useState({
    id: null,
    status: "loading",
    experience: null,
    error: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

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

  async function handleSubmit(experience) {
    setSubmitting(true);
    setSubmitError("");
    try {
      await api(`/experiences/${id}`, { method: "PUT", body: experience });
      navigate("/experiences", { replace: true });
    } catch (requestError) {
      setSubmitError(requestError.message || "Unable to update this experience.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentResult = result.id === id ? result : null;
  const status = !validId ? "not-found" : currentResult?.status || "loading";
  const experience = currentResult?.experience;

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Experience Passport", to: "/experiences" },
        { label: "Edit Experience" },
      ]}
      title="Edit Experience"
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
        <ExperienceForm
          initialValues={experience}
          onSubmit={handleSubmit}
          submitting={submitting}
          serverError={submitError}
          submitLabel="Save changes"
        />
      )}
    </ExperiencePageLayout>
  );
}
