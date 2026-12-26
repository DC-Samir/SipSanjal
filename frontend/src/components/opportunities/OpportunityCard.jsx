import { Link } from "react-router-dom";
import Button from "../ui/Button";

function formatDate(value) {
  if (!value) return "Date not available";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Date not available";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function OpportunityCard({
  opportunity,
  isSaved = false,
  busy = false,
  showDetails = false,
  onSave,
  onRemove,
}) {
  return (
    <article className="min-w-0 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[#172744]">
            {opportunity.position}
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            {opportunity.location}
            {opportunity.salary ? ` · ${opportunity.salary}` : ""}
          </p>
          <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs leading-5 text-slate-600">
            {opportunity.description}
          </p>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-500">
            <div>
              <dt className="inline font-medium">Experience: </dt>
              <dd className="inline">
                {opportunity.required_experience ?? 0} years
              </dd>
            </div>
            {opportunity.required_skills && (
              <div className="min-w-0">
                <dt className="inline font-medium">Skills: </dt>
                <dd className="inline break-words">{opportunity.required_skills}</dd>
              </div>
            )}
            <div>
              <dt className="inline font-medium">Deadline: </dt>
              <dd className="inline">{formatDate(opportunity.deadline)}</dd>
            </div>
          </dl>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
          {showDetails && (
            <Link
              to={`/opportunities/${opportunity.id}`}
              state={{ opportunity }}
              className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#e1e6ef] px-3.5 text-[11px] font-semibold text-[#17345d] hover:bg-[#f5f7fb]"
            >
              View details
            </Link>
          )}
          <Button
            type="button"
            variant={isSaved ? "outline" : "primary"}
            disabled={busy || (isSaved && !onRemove)}
            onClick={isSaved ? onRemove : onSave}
            className="min-h-9 shrink-0 rounded-lg px-3.5 text-[11px]"
          >
            {busy ? "Please wait..." : isSaved ? (onRemove ? "Remove saved" : "Saved") : "Save opportunity"}
          </Button>
        </div>
      </div>
    </article>
  );
}
