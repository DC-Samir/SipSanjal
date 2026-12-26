import pool from "../config/db.js";

function addExperienceFilters(filters, values, alias) {
  const conditions = [];
  for (const field of ["country", "job_title", "department"]) {
    if (filters[field]) {
      values.push(`%${filters[field]}%`);
      conditions.push(`${alias}.${field} ILIKE $${values.length}`);
    }
  }
  if (filters.skills.length) {
    values.push(filters.skills.map((skill) => `%${skill}%`));
    conditions.push(
      `EXISTS (
         SELECT 1
         FROM unnest(${alias}.skills) AS skill(value)
         WHERE skill.value ILIKE ANY($${values.length}::TEXT[])
       )`,
    );
  }
  return conditions;
}

function buildDirectoryQuery(filters) {
  const values = [];
  const conditions = [
    "professional.role = 'USER'",
    "professional.profile_type = 'PROFESSIONAL'",
  ];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    const searchParameter = `$${values.length}`;
    conditions.push(
      `(professional.name ILIKE ${searchParameter}
        OR EXISTS (
          SELECT 1
          FROM hospitality_experiences AS search_experience
          WHERE search_experience.user_id = professional.id
            AND (
              search_experience.company_name ILIKE ${searchParameter}
              OR search_experience.job_title ILIKE ${searchParameter}
              OR search_experience.department ILIKE ${searchParameter}
              OR EXISTS (
                SELECT 1
                FROM unnest(search_experience.skills) AS search_skill(value)
                WHERE search_skill.value ILIKE ${searchParameter}
              )
            )
        ))`,
    );
  }

  const filterValues = [...values];
  const filterConditions = addExperienceFilters(
    filters,
    filterValues,
    "matching_experience",
  );
  values.push(...filterValues.slice(values.length));
  if (filterConditions.length) {
    conditions.push(
      `EXISTS (
         SELECT 1
         FROM hospitality_experiences AS matching_experience
         WHERE matching_experience.user_id = professional.id
           AND ${filterConditions.join(" AND ")}
       )`,
    );
  }

  return { conditions, values };
}

export async function findProfessionals({
  search,
  country,
  job_title,
  department,
  skills,
  limit,
  offset,
}) {
  const filters = { search, country, job_title, department, skills };
  const { conditions, values } = buildDirectoryQuery(filters);
  const where = `WHERE ${conditions.join(" AND ")}`;

  const experienceValues = [...values];
  const experienceConditions = addExperienceFilters(
    filters,
    experienceValues,
    "experience",
  );
  const experienceWhere = experienceConditions.length
    ? `AND ${experienceConditions.join(" AND ")}`
    : "";

  // Aggregate experience rows before applying LIMIT so each page contains full professional cards.
  const [professionals, count] = await Promise.all([
    pool.query(
      `SELECT professional.id, professional.name,
              COALESCE(
                json_agg(
                  json_build_object(
                    'id', directory_experience.id,
                    'country', directory_experience.country,
                    'company_name', directory_experience.company_name,
                    'department', directory_experience.department,
                    'job_title', directory_experience.job_title,
                    'start_date', directory_experience.start_date,
                    'end_date', directory_experience.end_date,
                    'currently_working', directory_experience.currently_working,
                    'responsibilities', directory_experience.responsibilities,
                    'skills', directory_experience.skills,
                    'certifications', directory_experience.certifications
                  )
                  ORDER BY directory_experience.start_date DESC,
                           directory_experience.id DESC
                ) FILTER (WHERE directory_experience.id IS NOT NULL),
                '[]'::JSON
              ) AS experiences
       FROM users AS professional
       LEFT JOIN LATERAL (
         SELECT experience.id, experience.country, experience.company_name,
                experience.department, experience.job_title, experience.start_date,
                experience.end_date, experience.currently_working,
                experience.responsibilities, experience.skills,
                experience.certifications
         FROM hospitality_experiences AS experience
         WHERE experience.user_id = professional.id ${experienceWhere}
         ORDER BY experience.start_date DESC, experience.id DESC
       ) AS directory_experience ON TRUE
       ${where}
       GROUP BY professional.id, professional.name
       ORDER BY professional.name, professional.id
       LIMIT $${experienceValues.length + 1}
       OFFSET $${experienceValues.length + 2}`,
      [...experienceValues, limit, offset],
    ),
    pool.query(
      `SELECT COUNT(*)::INTEGER AS total
       FROM users AS professional
       ${where}`,
      values,
    ),
  ]);

  return { rows: professionals.rows, total: count.rows[0].total };
}
