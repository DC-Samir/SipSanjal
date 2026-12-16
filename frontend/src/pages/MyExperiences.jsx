import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import { useAuth } from "../hooks/useAuth";

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function parseDate(value) {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);
  return date
    ? new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
      }).format(date)
    : "—";
}

function formatDuration(experience) {
  const start = parseDate(experience.start_date);
  const end = experience.currently_working
    ? new Date()
    : parseDate(experience.end_date);

  if (!start || !end || end < start) return "Not available";

  let months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    end.getMonth() -
    start.getMonth();
  if (end.getDate() < start.getDate()) months -= 1;
  if (months <= 0) return "Less than 1 month";

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (remainingMonths) {
    parts.push(`${remainingMonths} ${remainingMonths === 1 ? "mo" : "mos"}`);
  }
  return parts.join(" ");
}

function formatDateRange(experience) {
  const endDate = experience.currently_working
    ? "Present"
    : formatDate(experience.end_date);
  return `${formatDate(experience.start_date)} – ${endDate}`;
}

const EMPTY_FILTERS = {
  country: "",
  job_title: "",
  department: "",
  skills: "",
};

function requestExperiences(filters = EMPTY_FILTERS) {
  const query = new URLSearchParams();
  for (const field of ["country", "job_title", "department"]) {
    const value = filters[field]?.trim();
    if (value) query.set(field, value);
  }
  const skills = filters.skills?.trim();
  if (skills) query.set("skills", skills);
  const queryString = query.toString();

  return api(`/experiences${queryString ? `?${queryString}` : ""}`).then((data) => {
    if (!Array.isArray(data)) {
      throw new Error("The server returned an invalid experiences response.");
    }
    return data;
  });
}

export default function MyExperiences() {
  const { user } = useAuth();
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [draftFilters, setDraftFilters] = useState(() => ({
    ...EMPTY_FILTERS,
  }));
  const [appliedFilters, setAppliedFilters] = useState(() => ({
    ...EMPTY_FILTERS,
  }));

  const loadExperiences = useCallback(async (filters) => {
    try {
      const data = await requestExperiences(filters);
      setExperiences(data);
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Unable to load experiences.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    requestExperiences(appliedFilters)
      .then((data) => {
        if (active) {
          setExperiences(data);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load experiences.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedFilters]);

  async function handleDelete(experience) {
    const confirmed = window.confirm(
      `Delete the ${experience.job_title} experience at ${experience.company_name}?`,
    );
    if (!confirmed) return;

    setDeletingId(experience.id);
    setError("");
    try {
      await api(`/experiences/${experience.id}`, { method: "DELETE" });
      setExperiences((currentExperiences) =>
        currentExperiences.filter((item) => item.id !== experience.id),
      );
      setLoading(true);
      await loadExperiences(appliedFilters);
    } catch (requestError) {
      setError(requestError.message || "Unable to delete this experience.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleRetry() {
    setError("");
    setLoading(true);
    void loadExperiences(appliedFilters);
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setDraftFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  function handleSearch(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    setAppliedFilters({ ...draftFilters });
  }

  function handleClearFilters() {
    const clearedFilters = { ...EMPTY_FILTERS };
    setDraftFilters(clearedFilters);
    setError("");
    setLoading(true);
    setAppliedFilters(clearedFilters);
  }

  const hasActiveFilters = Object.values(appliedFilters).some((value) =>
    value.trim(),
  );
  const countryCount = new Set(
    experiences.map((experience) => experience.country).filter(Boolean),
  ).size;
  const displayName = user?.name || "Professional";
  const initials = getInitials(displayName);
  const isProfessional =
    user?.role === "USER" && user?.profile_type === "PROFESSIONAL";
  const isEmployer = user?.role === "USER" && user?.profile_type === "EMPLOYER";
  const isAdmin = user?.role === "ADMIN";
  const canManageExperiences = isProfessional || isAdmin;
  const pageTitle = isProfessional
    ? "My Experiences"
    : isEmployer
      ? "Professional Experiences"
      : isAdmin
        ? "All Experiences"
        : "Experiences";

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Experience Passport" },
      ]}
      title={pageTitle}
      action={
        isProfessional && (
          <Link
            to="/experiences/new"
            className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#14325C] px-3.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#102947] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14325C]"
          >
            + Add experience
          </Link>
        )
      }
    >
      <section
        aria-label={`${pageTitle} summary`}
        className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e1e6ef] bg-white px-4 py-3 sm:px-5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#14325C] text-xs font-semibold text-white">
            {initials}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-[#172744]">
              {displayName}
            </h2>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {isProfessional
                ? "Professional experience"
                : isEmployer
                  ? "Professional experience directory"
                  : isAdmin
                    ? "Experience records"
                    : "Hospitality experience"}
            </p>
          </div>
        </div>
        <div className="sm:text-right">
          <p className="text-sm font-bold text-[#17345d]">
            {countryCount} {countryCount === 1 ? "country" : "countries"}
          </p>
          <p className="text-[10px] text-slate-500">
            Across {experiences.length}{" "}
            {experiences.length === 1 ? "experience" : "experiences"}
          </p>
        </div>
      </section>

      <section className="mt-4" aria-labelledby="experience-list-heading">
        {isEmployer && (
          <form
            onSubmit={handleSearch}
            className="mb-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                id="experience-filter-country"
                name="country"
                label="Country"
                value={draftFilters.country}
                onChange={handleFilterChange}
                placeholder="Filter by country"
              />
              <Input
                id="experience-filter-job-title"
                name="job_title"
                label="Job title"
                value={draftFilters.job_title}
                onChange={handleFilterChange}
                placeholder="Filter by job title"
              />
              <Input
                id="experience-filter-department"
                name="department"
                label="Department"
                value={draftFilters.department}
                onChange={handleFilterChange}
                placeholder="Filter by department"
              />
              <div>
                <Input
                  id="experience-filter-skills"
                  name="skills"
                  label="Skills"
                  value={draftFilters.skills}
                  onChange={handleFilterChange}
                  placeholder="e.g. Guest relations, Opera PMS"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Separate skills with commas.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#e1e6ef] px-3.5 text-[11px] font-semibold text-[#17345d] hover:bg-[#f5f7fb]"
              >
                Clear Filters
              </button>
              <button
                type="submit"
                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#14325C] px-3.5 text-[11px] font-semibold text-white hover:bg-[#102947]"
              >
                Search
              </button>
            </div>
          </form>
        )}

        <h2
          id="experience-list-heading"
          className="text-xs font-semibold text-[#172744]"
        >
          Experience
        </h2>

        {error && (
          <div className="mt-3 space-y-3">
            <Alert>{error}</Alert>
            <button
              type="button"
              onClick={handleRetry}
              className="text-xs font-semibold text-[#14325C] underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div
            role="status"
            className="mt-3 rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500"
          >
            Loading experiences...
          </div>
        ) : !error && experiences.length === 0 ? (
          <div className="mt-3 rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#172744]">
              No experiences yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isProfessional
                ? "Add your hospitality work history to start your passport."
                : isEmployer && hasActiveFilters
                  ? "No professional experiences match the selected filters."
                  : "No hospitality experience records are available yet."}
            </p>
            {isProfessional && (
              <Link
                to="/experiences/new"
                className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg bg-[#14325C] px-3.5 text-[11px] font-semibold text-white hover:bg-[#102947]"
              >
                Add your first experience
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {experiences.map((experience) => (
              <article
                key={experience.id}
                className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-4 shadow-sm sm:px-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#172744]">
                      {experience.job_title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {experience.company_name}
                      {experience.department
                        ? ` · ${experience.department}`
                        : ""}
                      {experience.country ? ` · ${experience.country}` : ""}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {formatDateRange(experience)}{" "}
                      <span className="px-1">·</span>
                      {formatDuration(experience)}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-xs leading-5 text-slate-600">
                      {experience.responsibilities}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                    <Link
                      to={`/experiences/${experience.id}`}
                      className="inline-flex min-h-8 items-center justify-center rounded-md border border-[#e1e6ef] px-3 text-[10px] font-semibold text-[#17345d] hover:bg-[#f5f7fb]"
                    >
                      View
                    </Link>
                    {canManageExperiences && (
                      <>
                        <Link
                          to={`/experiences/${experience.id}/edit`}
                          className="inline-flex min-h-8 items-center justify-center rounded-md border border-[#e1e6ef] px-3 text-[10px] font-semibold text-[#17345d] hover:bg-[#f5f7fb]"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId === experience.id}
                          onClick={() => void handleDelete(experience)}
                          className="inline-flex min-h-8 items-center justify-center rounded-md border border-red-200 px-3 text-[10px] font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === experience.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </ExperiencePageLayout>
  );
}
