import pool from "../config/db.js";

export const APPLICATION_STATUSES = [
  "SUBMITTED",
  "IN_REVIEW",
  "ACCEPTED",
  "REJECTED",
];

const APPLICATION_DETAILS = `
  application.id, application.professional_id, application.opportunity_id,
  application.status, application.applied_at, application.updated_at,
  applicant.name AS applicant_name, applicant.email AS applicant_email,
  opportunity.position AS opportunity_title, opportunity.description AS opportunity_description,
  opportunity.location AS opportunity_location, opportunity.deadline AS opportunity_deadline,
  employer.name AS employer_name, employer.email AS employer_email
`;

export async function createApplicationsTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id SERIAL PRIMARY KEY,
        professional_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
        applied_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT applications_status_check
          CHECK (status IN ('SUBMITTED', 'IN_REVIEW', 'ACCEPTED', 'REJECTED')),
        CONSTRAINT applications_professional_opportunity_unique
          UNIQUE (professional_id, opportunity_id)
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS applications_status_idx
      ON applications (status)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS applications_opportunity_id_idx
      ON applications (opportunity_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS applications_applied_at_idx
      ON applications (applied_at DESC)
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createApplication(professionalId, opportunityId) {
  const result = await pool.query(
    `INSERT INTO applications (professional_id, opportunity_id)
     SELECT applicant.id, opportunity.id
     FROM users AS applicant
     JOIN opportunities AS opportunity ON opportunity.id = $2
     WHERE applicant.id = $1
       AND applicant.role = 'USER'
       AND applicant.profile_type = 'PROFESSIONAL'
       AND opportunity.status = 'OPEN'
       AND opportunity.deadline >= CURRENT_DATE
     RETURNING id, professional_id, opportunity_id, status, applied_at, updated_at`,
    [professionalId, opportunityId],
  );
  return result.rows[0];
}

export async function findApplicationsByProfessionalId(professionalId) {
  const result = await pool.query(
    `SELECT ${APPLICATION_DETAILS}
     FROM applications AS application
     JOIN users AS applicant ON applicant.id = application.professional_id
     JOIN opportunities AS opportunity ON opportunity.id = application.opportunity_id
     JOIN users AS employer ON employer.id = opportunity.employer_id
     WHERE application.professional_id = $1
     ORDER BY application.applied_at DESC, application.id DESC`,
    [professionalId],
  );
  return result.rows;
}

export async function findApplicationsForAdmin({ search, status, limit, offset }) {
  const [applications, count] = await Promise.all([
    pool.query(
      `SELECT ${APPLICATION_DETAILS}
       FROM applications AS application
       JOIN users AS applicant ON applicant.id = application.professional_id
       JOIN opportunities AS opportunity ON opportunity.id = application.opportunity_id
       JOIN users AS employer ON employer.id = opportunity.employer_id
       WHERE ($1 = '' OR applicant.name ILIKE '%' || $1 || '%'
              OR applicant.email ILIKE '%' || $1 || '%'
              OR opportunity.position ILIKE '%' || $1 || '%')
         AND ($2 = 'ALL' OR application.status = $2)
       ORDER BY application.applied_at DESC, application.id DESC
       LIMIT $3 OFFSET $4`,
      [search, status, limit, offset],
    ),
    pool.query(
      `SELECT COUNT(*)::INTEGER AS total
       FROM applications AS application
       JOIN users AS applicant ON applicant.id = application.professional_id
       JOIN opportunities AS opportunity ON opportunity.id = application.opportunity_id
       WHERE ($1 = '' OR applicant.name ILIKE '%' || $1 || '%'
              OR applicant.email ILIKE '%' || $1 || '%'
              OR opportunity.position ILIKE '%' || $1 || '%')
         AND ($2 = 'ALL' OR application.status = $2)`,
      [search, status],
    ),
  ]);

  return { rows: applications.rows, total: count.rows[0].total };
}

export async function findApplicationDetailsById(id) {
  const result = await pool.query(
    `SELECT ${APPLICATION_DETAILS}
     FROM applications AS application
     JOIN users AS applicant ON applicant.id = application.professional_id
     JOIN opportunities AS opportunity ON opportunity.id = application.opportunity_id
     JOIN users AS employer ON employer.id = opportunity.employer_id
     WHERE application.id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function updateApplicationStatus(id, status) {
  const result = await pool.query(
    `UPDATE applications
     SET status = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING id, professional_id, opportunity_id, status, applied_at, updated_at`,
    [id, status],
  );
  return result.rows[0];
}
