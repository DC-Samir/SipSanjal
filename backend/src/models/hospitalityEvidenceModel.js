import pool from "../config/db.js";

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
