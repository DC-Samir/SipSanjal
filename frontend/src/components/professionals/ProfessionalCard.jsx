function formatDate(value) {
  if (typeof value !== "string" || !value) return "Date unavailable";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function ProfessionalCard({ professional }) {
  const profile =
    professional && typeof professional === "object" ? professional : {};
  const name =
    typeof profile.name === "string" && profile.name.trim()
      ? profile.name.trim()
      : "Professional";
  const experiences = Array.isArray(profile.experiences)
    ? profile.experiences.filter(
        (experience) => experience && typeof experience === "object",
      )
    : [];
  const skills = [
    ...new Set(
      experiences.flatMap((experience) =>
        Array.isArray(experience.skills)
          ? experience.skills
              .filter((skill) => typeof skill === "string")
              .map((skill) => skill.trim())
              .filter(Boolean)
          : [],
      ),
    ),
  ];
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <article className="min-w-0 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e4ebf6] text-xs font-bold text-[#14325C]"
        >
          {initials || "P"}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-[#172744]">
            {name}
          </h2>
          <p className="mt-1 text-[11px] text-slate-500">
            {experiences.length} {experiences.length === 1 ? "experience" : "experiences"}
          </p>
        </div>
      </div>

      {experiences.length > 0 ? (
        <div className="mt-4 space-y-3 border-t border-[#e1e6ef] pt-3">
          {experiences.slice(0, 2).map((experience, index) => (
            <section key={experience.id ?? `${profile.id ?? "profile"}-${index}`}>
              <h3 className="text-xs font-semibold text-[#172744]">
                {typeof experience.job_title === "string" && experience.job_title.trim()
                  ? experience.job_title
                  : "Hospitality experience"}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-600">
                {[experience.company_name, experience.department, experience.country]
                  .filter((value) => typeof value === "string" && value.trim())
                  .join(" · ") || "Employer and location unavailable"}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                {formatDate(experience.start_date)} – {experience.currently_working
                  ? "Present"
                  : formatDate(experience.end_date)}
              </p>
            </section>
          ))}
          {experiences.length > 2 && (
            <p className="text-[10px] font-medium text-slate-500">
              And {experiences.length - 2} more experiences
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 border-t border-[#e1e6ef] pt-3 text-xs text-slate-500">
          No experience details have been added yet.
        </p>
      )}

      {skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.slice(0, 6).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-[#f1f4f9] px-2 py-1 text-[10px] font-medium text-[#263957]"
            >
              {skill}
            </span>
          ))}
          {skills.length > 6 && (
            <span className="px-1 py-1 text-[10px] text-slate-500">
              +{skills.length - 6}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
