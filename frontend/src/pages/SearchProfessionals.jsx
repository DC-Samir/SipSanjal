import { useEffect, useState } from "react";
import { searchProfessionals } from "../api/professionals";
import ProfessionalCard from "../components/professionals/ProfessionalCard";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Input from "../components/ui/Input";
import useDebounce from "../hooks/useDebounce";

const EMPTY_FILTERS = {
  country: "",
  job_title: "",
  department: "",
  skills: "",
};
const PAGE_SIZE = 10;

export default function SearchProfessionals() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [professionals, setProfessionals] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loadedKey, setLoadedKey] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const requestKey = JSON.stringify({
    search: debouncedSearch.trim(),
    ...filters,
    page,
    retryCount,
  });

  useEffect(() => {
    let active = true;
    searchProfessionals({
      search: debouncedSearch,
      ...filters,
      page,
      limit: PAGE_SIZE,
    })
      .then((result) => {
        if (!Array.isArray(result?.data) || !result.pagination) {
          throw new Error("The server returned an invalid professional directory response.");
        }
        const lastPage = Math.max(result.pagination.totalPages || 0, 1);
        if (page > lastPage) {
          if (active) setPage(lastPage);
          return;
        }
        if (active) {
          setProfessionals(result.data);
          setPagination(result.pagination);
          setError("");
          setLoadedKey(requestKey);
        }
      })
      .catch((requestError) => {
        if (active) {
          // Never leave results from a different query visible after this request fails.
          setProfessionals([]);
          setPagination(null);
          setError(requestError.message || "Unable to load professionals.");
          setLoadedKey(requestKey);
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, filters, page, requestKey]);

  function updateSearch(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  function retry() {
    setError("");
    setLoadedKey("");
    setRetryCount((count) => count + 1);
  }

  const loading = loadedKey !== requestKey;
  const totalPages = Math.max(pagination?.totalPages || 0, 1);
  const hasFilters = Boolean(
    search.trim() || Object.values(filters).some((value) => value.trim()),
  );

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Professional Directory" },
      ]}
      title="Professional Directory"
    >
      <form
        onSubmit={(event) => event.preventDefault()}
        className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <Input
            id="professional-search"
            label="Search professionals"
            value={search}
            onChange={updateSearch}
            placeholder="Name, role, or skill"
          />
          <Input
            id="professional-country"
            name="country"
            label="Country"
            value={filters.country}
            onChange={updateFilter}
            placeholder="Filter by country"
          />
          <Input
            id="professional-job-title"
            name="job_title"
            label="Job title"
            value={filters.job_title}
            onChange={updateFilter}
            placeholder="Filter by job title"
          />
          <Input
            id="professional-department"
            name="department"
            label="Department"
            value={filters.department}
            onChange={updateFilter}
            placeholder="Filter by department"
          />
          <div>
            <Input
              id="professional-skills"
              name="skills"
              label="Skills"
              value={filters.skills}
              onChange={updateFilter}
              placeholder="e.g. Guest relations"
            />
            <p className="mt-1 text-[10px] text-slate-500">
              Separate multiple skills with commas.
            </p>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="rounded-md border border-[#e1e6ef] px-3 py-2 text-xs font-semibold text-[#17345d] hover:bg-[#f5f7fb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear filters
          </button>
        </div>
      </form>

      <section className="mt-4" aria-live="polite">
        {error && (
          <div className="mb-3 space-y-2">
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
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
            Loading professionals...
          </div>
        ) : !error && professionals.length === 0 ? (
          <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#172744]">
              {hasFilters ? "No matching professionals" : "No professionals found"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasFilters
                ? "Try changing or clearing the search filters."
                : "Professional profiles will appear here when available."}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                {pagination?.total ?? professionals.length} professionals
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {professionals.map((professional) => (
                <ProfessionalCard key={professional.id} professional={professional} />
              ))}
            </div>
            {pagination && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e1e6ef] bg-white px-4 py-3">
                <p className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="rounded-md border border-[#e1e6ef] px-3 py-2 text-xs font-semibold text-[#17345d] hover:bg-[#f5f7fb] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages || loading}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-md border border-[#e1e6ef] px-3 py-2 text-xs font-semibold text-[#17345d] hover:bg-[#f5f7fb] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </ExperiencePageLayout>
  );
}
