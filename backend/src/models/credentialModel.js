import pool from "../config/db.js";

const CREDENTIAL_COLUMNS = `
  id, user_id, credential_name, issuing_organization, issue_date,
  expiry_date, credential_id, credential_url, description, created_at, updated_at
`;
const PROFESSIONAL_CREDENTIAL_COLUMNS = `
  c.id, c.user_id, c.credential_name, c.issuing_organization, c.issue_date,
  c.expiry_date, c.credential_id, c.credential_url, c.description,
  c.created_at, c.updated_at
`;

export async function createCredentialsTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS credentials (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        credential_name VARCHAR(150) NOT NULL,
        issuing_organization VARCHAR(150) NOT NULL,
        issue_date DATE NOT NULL,
        expiry_date DATE,
        credential_id VARCHAR(100),
        credential_url TEXT,
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT credentials_expiry_date_check
          CHECK (expiry_date IS NULL OR expiry_date >= issue_date)
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS credentials_user_id_idx
      ON credentials (user_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS credentials_issue_date_idx
      ON credentials (issue_date DESC)
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createCredential(userId, credential) {
  const result = await pool.query(
    `INSERT INTO credentials (
       user_id, credential_name, issuing_organization, issue_date,
       expiry_date, credential_id, credential_url, description
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${CREDENTIAL_COLUMNS}`,
    [
      userId,
      credential.credential_name,
      credential.issuing_organization,
      credential.issue_date,
      credential.expiry_date,
      credential.credential_id,
      credential.credential_url,
      credential.description,
    ],
  );
  return result.rows[0];
}

export async function findCredentialsByUserId(userId) {
  const result = await pool.query(
    `SELECT ${CREDENTIAL_COLUMNS}
     FROM credentials
     WHERE user_id = $1
     ORDER BY issue_date DESC, id DESC`,
    [userId],
  );
  return result.rows;
}

export async function findProfessionalCredentials() {
  const result = await pool.query(
    `SELECT ${PROFESSIONAL_CREDENTIAL_COLUMNS}
     FROM credentials AS c
     JOIN users AS u ON u.id = c.user_id
     WHERE u.role = 'USER' AND u.profile_type = 'PROFESSIONAL'
     ORDER BY c.issue_date DESC, c.id DESC`,
  );
  return result.rows;
}

export async function findCredentialByIdAndUserId(id, userId) {
  const result = await pool.query(
    `SELECT ${CREDENTIAL_COLUMNS}
     FROM credentials
     WHERE id = $1 AND user_id = $2`,
    [id, userId],
  );
  return result.rows[0];
}

export async function findProfessionalCredentialById(id) {
  const result = await pool.query(
    `SELECT ${PROFESSIONAL_CREDENTIAL_COLUMNS}
     FROM credentials AS c
     JOIN users AS u ON u.id = c.user_id
     WHERE c.id = $1
       AND u.role = 'USER'
       AND u.profile_type = 'PROFESSIONAL'`,
    [id],
  );
  return result.rows[0];
}

export async function findCredentialById(id) {
  const result = await pool.query(
    `SELECT ${CREDENTIAL_COLUMNS}
     FROM credentials
     WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function updateCredentialByIdAndUserId(id, userId, credential) {
  const result = await pool.query(
    `UPDATE credentials
     SET credential_name = $1,
         issuing_organization = $2,
         issue_date = $3,
         expiry_date = $4,
         credential_id = $5,
         credential_url = $6,
         description = $7,
         updated_at = NOW()
     WHERE id = $8 AND user_id = $9
     RETURNING ${CREDENTIAL_COLUMNS}`,
    [
      credential.credential_name,
      credential.issuing_organization,
      credential.issue_date,
      credential.expiry_date,
      credential.credential_id,
      credential.credential_url,
      credential.description,
      id,
      userId,
    ],
  );
  return result.rows[0];
}

export async function deleteCredentialByIdAndUserId(id, userId) {
  const result = await pool.query(
    `DELETE FROM credentials
     WHERE id = $1 AND user_id = $2
     RETURNING ${CREDENTIAL_COLUMNS}`,
    [id, userId],
  );
  return result.rows[0];
}
