import pool from "../config/db.js";

const EXPERIENCE_COLUMNS = `
  id, user_id, country, company_name, department, job_title,
  start_date, end_date, currently_working, responsibilities,
  skills, certifications, created_at, updated_at
`;
const EXPERIENCE_SELECT_COLUMNS = `
  e.id, e.user_id, e.country, e.company_name, e.department, e.job_title,
  e.start_date, e.end_date, e.currently_working, e.responsibilities,
  e.skills, e.certifications, e.created_at, e.updated_at
`;

export async function createHospitalityExperiencesTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS hospitality_experiences (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL
          REFERENCES users(id) ON DELETE CASCADE,
        country TEXT NOT NULL,
        company_name TEXT NOT NULL,
        department TEXT NOT NULL,
        job_title TEXT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE,
        currently_working BOOLEAN NOT NULL DEFAULT FALSE,
        responsibilities TEXT NOT NULL,
        skills TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
        certifications TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT hospitality_experiences_end_date_check
          CHECK (end_date IS NULL OR end_date >= start_date),
        CONSTRAINT hospitality_experiences_currently_working_check
          CHECK (NOT currently_working OR end_date IS NULL)
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_experiences_user_id_idx
      ON hospitality_experiences (user_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_experiences_country_idx
      ON hospitality_experiences (country)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_experiences_job_title_idx
      ON hospitality_experiences (job_title)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_experiences_skills_gin_idx
      ON hospitality_experiences USING GIN (skills)
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createExperience(userId, experience) {
  const result = await pool.query(
    `INSERT INTO hospitality_experiences (
       user_id, country, company_name, department, job_title,
       start_date, end_date, currently_working, responsibilities,
       skills, certifications
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${EXPERIENCE_COLUMNS}`,
    [
      userId,
      experience.country,
      experience.company_name,
      experience.department,
      experience.job_title,
      experience.start_date,
      experience.end_date,
      experience.currently_working,
      experience.responsibilities,
      experience.skills,
      experience.certifications,
    ],
  );
  return result.rows[0];
}

async function searchExperiences({ userId, professionalOnly, filters }) {
  const conditions = [];
  const values = [];
  if (userId !== undefined) {
    values.push(userId);
    conditions.push(`e.user_id = $${values.length}`);
  }
  if (professionalOnly) {
    conditions.push("u.role = 'USER' AND u.profile_type = 'PROFESSIONAL'");
  }

  for (const field of ["country", "job_title", "department"]) {
    const value = filters[field];
    if (value) {
      values.push(`%${value}%`);
      conditions.push(`e.${field} ILIKE $${values.length}`);
    }
  }

  if (filters.skills?.length) {
    values.push(filters.skills.map((skill) => `%${skill}%`));
    conditions.push(
      `EXISTS (
         SELECT 1
         FROM unnest(e.skills) AS skill(value)
         WHERE skill.value ILIKE ANY($${values.length}::TEXT[])
       )`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT ${EXPERIENCE_SELECT_COLUMNS}
     FROM hospitality_experiences AS e
     JOIN users AS u ON u.id = e.user_id
     ${where}
     ORDER BY e.start_date DESC, e.id DESC`,
    values,
  );
  return result.rows;
}

export async function findExperiencesByUserId(userId, filters = {}) {
  return searchExperiences({ userId, filters });
}

export async function findProfessionalExperiences(filters = {}) {
  return searchExperiences({ professionalOnly: true, filters });
}

export async function findAllExperiences(filters = {}) {
  return searchExperiences({ filters });
}

export async function findExperienceByIdAndUserId(id, userId) {
  const result = await pool.query(
    `SELECT ${EXPERIENCE_COLUMNS}
     FROM hospitality_experiences
     WHERE id = $1 AND user_id = $2`,
    [id, userId],
  );
  return result.rows[0];
}

export async function findProfessionalExperienceById(id) {
  const result = await pool.query(
    `SELECT ${EXPERIENCE_SELECT_COLUMNS}
     FROM hospitality_experiences AS e
     JOIN users AS u ON u.id = e.user_id
     WHERE e.id = $1
       AND u.role = 'USER'
       AND u.profile_type = 'PROFESSIONAL'`,
    [id],
  );
  return result.rows[0];
}

export async function findExperienceById(id) {
  const result = await pool.query(
    `SELECT ${EXPERIENCE_COLUMNS}
     FROM hospitality_experiences
     WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

async function updateExperience(id, experience, userId) {
  const ownerCondition = userId === undefined ? "" : "AND user_id = $12";
  const values = [
    experience.country,
    experience.company_name,
    experience.department,
    experience.job_title,
    experience.start_date,
    experience.end_date,
    experience.currently_working,
    experience.responsibilities,
    experience.skills,
    experience.certifications,
    id,
  ];
  if (userId !== undefined) {
    values.push(userId);
  }

  const result = await pool.query(
    `UPDATE hospitality_experiences
     SET country = $1,
         company_name = $2,
         department = $3,
         job_title = $4,
         start_date = $5,
         end_date = $6,
         currently_working = $7,
         responsibilities = $8,
         skills = $9,
         certifications = $10,
         updated_at = NOW()
     WHERE id = $11 ${ownerCondition}
     RETURNING ${EXPERIENCE_COLUMNS}`,
    values,
  );
  return result.rows[0];
}

export async function updateExperienceByIdAndUserId(id, userId, experience) {
  return updateExperience(id, experience, userId);
}

export async function updateExperienceById(id, experience) {
  return updateExperience(id, experience);
}

async function deleteExperience(id, userId) {
  const ownerCondition = userId === undefined ? "" : "AND user_id = $2";
  const values = userId === undefined ? [id] : [id, userId];
  const result = await pool.query(
    `DELETE FROM hospitality_experiences
     WHERE id = $1 ${ownerCondition}
     RETURNING ${EXPERIENCE_COLUMNS}`,
    values,
  );
  return result.rows[0];
}

export async function deleteExperienceByIdAndUserId(id, userId) {
  return deleteExperience(id, userId);
}

export async function deleteExperienceById(id) {
  return deleteExperience(id);
}
