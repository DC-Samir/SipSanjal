import pool from "../config/db.js";

const EVIDENCE_PUBLIC_COLUMNS = `
  id, user_id, experience_id, document_title, document_type,
  verification_status, admin_remarks, reviewed_by, reviewed_at,
  created_at, updated_at
`;
// Review queries include the professional and experience names used by the admin table.
const EVIDENCE_REVIEW_COLUMNS = `
  evidence.id, evidence.user_id, evidence.experience_id,
  evidence.document_title, evidence.document_type,
  evidence.verification_status, evidence.admin_remarks,
  evidence.reviewed_by, evidence.reviewed_at,
  evidence.created_at, evidence.updated_at,
  owner.name AS professional_name,
  experience.job_title, experience.company_name
`;

export async function createHospitalityEvidenceTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS hospitality_experiences_id_user_id_unique
      ON hospitality_experiences (id, user_id)
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS hospitality_evidence (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL
          REFERENCES users(id) ON DELETE CASCADE,
        experience_id INTEGER NOT NULL,
        document_title TEXT NOT NULL,
        document_type TEXT NOT NULL,
        file_path TEXT NOT NULL,
        verification_status TEXT NOT NULL DEFAULT 'PENDING',
        admin_remarks TEXT,
        reviewed_by INTEGER REFERENCES users(id),
        reviewed_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT hospitality_evidence_experience_owner_fkey
          FOREIGN KEY (experience_id, user_id)
          REFERENCES hospitality_experiences(id, user_id)
          ON DELETE CASCADE,
        CONSTRAINT hospitality_evidence_verification_status_check
          CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED'))
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_evidence_user_id_idx
      ON hospitality_evidence (user_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_evidence_experience_id_idx
      ON hospitality_evidence (experience_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS hospitality_evidence_status_idx
      ON hospitality_evidence (verification_status)
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createHospitalityEvidence(
  userId,
  experienceId,
  evidence,
) {
  const result = await pool.query(
    `INSERT INTO hospitality_evidence (
       user_id, experience_id, document_title, document_type, file_path
     )
     SELECT u.id, e.id, $3, $4, $5
     FROM users AS u
     JOIN hospitality_experiences AS e ON e.user_id = u.id
     WHERE u.id = $1
       AND e.id = $2
       AND u.role = 'USER'
       AND u.profile_type = 'PROFESSIONAL'
     RETURNING ${EVIDENCE_PUBLIC_COLUMNS}`,
    [userId, experienceId, evidence.document_title, evidence.document_type, evidence.file_path],
  );
  return result.rows[0];
}

export async function findHospitalityEvidenceById(id) {
  const result = await pool.query(
    `SELECT ${EVIDENCE_REVIEW_COLUMNS}
     FROM hospitality_evidence AS evidence
     JOIN users AS owner ON owner.id = evidence.user_id
     JOIN hospitality_experiences AS experience
       ON experience.id = evidence.experience_id
      AND experience.user_id = evidence.user_id
     WHERE evidence.id = $1`,
    [id],
  );
  return result.rows[0];
}

// Keep the stored filename internal to the document streaming controller.
export async function findHospitalityEvidenceStoredFilenameById(id) {
  const result = await pool.query(
    `SELECT file_path
     FROM hospitality_evidence
     WHERE id = $1`,
    [id],
  );
  return result.rows[0]?.file_path;
}

export async function findHospitalityEvidenceByProfessionalId(userId) {
  const result = await pool.query(
    `SELECT evidence.id, user_id, experience_id, document_title, document_type,
            verification_status, admin_remarks, reviewed_by, reviewed_at,
            evidence.created_at, updated_at
     FROM hospitality_evidence AS evidence
     JOIN users AS owner ON owner.id = evidence.user_id
     WHERE evidence.user_id = $1
       AND owner.role = 'USER'
       AND owner.profile_type = 'PROFESSIONAL'
     ORDER BY evidence.created_at DESC, evidence.id DESC`,
    [userId],
  );
  return result.rows;
}

export async function findAllHospitalityEvidenceForReview({ limit, offset }) {
  const [records, count] = await Promise.all([
    pool.query(
      `SELECT ${EVIDENCE_REVIEW_COLUMNS}
       FROM hospitality_evidence AS evidence
       JOIN users AS owner ON owner.id = evidence.user_id
       JOIN hospitality_experiences AS experience
         ON experience.id = evidence.experience_id
        AND experience.user_id = evidence.user_id
       ORDER BY
         CASE evidence.verification_status WHEN 'PENDING' THEN 0 ELSE 1 END,
         evidence.created_at ASC, evidence.id ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    ),
    pool.query(
      `SELECT COUNT(*)::INTEGER AS total,
              COUNT(*) FILTER (
                WHERE evidence.verification_status = 'PENDING'
              )::INTEGER AS pending_total
       FROM hospitality_evidence AS evidence
       JOIN users AS owner ON owner.id = evidence.user_id
       JOIN hospitality_experiences AS experience
         ON experience.id = evidence.experience_id
        AND experience.user_id = evidence.user_id`,
    ),
  ]);
  return {
    rows: records.rows,
    total: count.rows[0].total,
    pendingTotal: count.rows[0].pending_total,
  };
}

export async function updateHospitalityEvidenceVerification(
  id,
  verificationStatus,
  adminRemarks,
  reviewerId,
) {
  const result = await pool.query(
    `UPDATE hospitality_evidence
     SET verification_status = $2,
         admin_remarks = $3,
         reviewed_by = $4,
         reviewed_at = NOW(),
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${EVIDENCE_PUBLIC_COLUMNS}`,
    [id, verificationStatus, adminRemarks, reviewerId],
  );
  return result.rows[0];
}
