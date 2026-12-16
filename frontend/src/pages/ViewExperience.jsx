import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";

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
  const validId = isValidExperienceId(id);
  const [result, setResult] = useState({
    id: null,
    status: "loading",
    experience: null,
    error: "",
  });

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
      )}
    </ExperiencePageLayout>
  );
}
