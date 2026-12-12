import pool from "../config/db.js";
export async function createUsersTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'student'
          CHECK (role IN ('admin', 'teacher', 'student')),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        terms_accepted_at TIMESTAMPTZ
      )
    `);
    await client.query(
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(100)",
    );

    const legacyTables = await client.query(`
      SELECT
        to_regclass('professionals') IS NOT NULL AS has_professionals,
        to_regclass('employers') IS NOT NULL AS has_employers
    `);
    if (legacyTables.rows[0].has_professionals) {
      await client.query(`
        UPDATE users AS u
        SET name = LEFT(BTRIM(p.full_name), 100)
        FROM professionals AS p
        WHERE p.user_id = u.id
          AND (u.name IS NULL OR BTRIM(u.name) = '')
          AND NULLIF(BTRIM(p.full_name), '') IS NOT NULL
      `);
    }
    if (legacyTables.rows[0].has_employers) {
      await client.query(`
        UPDATE users AS u
        SET name = LEFT(BTRIM(e.company_name), 100)
        FROM employers AS e
        WHERE e.user_id = u.id
          AND (u.name IS NULL OR BTRIM(u.name) = '')
          AND NULLIF(BTRIM(e.company_name), '') IS NOT NULL
      `);
    }
    await client.query(`
      UPDATE users
      SET name = LEFT(COALESCE(NULLIF(BTRIM(SPLIT_PART(email, '@', 1)), ''), 'User'), 100)
      WHERE name IS NULL OR BTRIM(name) = ''
    `);
    await client.query("ALTER TABLE users ALTER COLUMN name SET NOT NULL");

    await client.query(`
      DO $$
      DECLARE role_check RECORD;
      BEGIN
        FOR role_check IN
          SELECT conname
          FROM pg_constraint
          WHERE conrelid = 'users'::regclass
            AND contype = 'c'
            AND POSITION('role' IN LOWER(pg_get_constraintdef(oid))) > 0
        LOOP
          EXECUTE FORMAT('ALTER TABLE users DROP CONSTRAINT %I', role_check.conname);
        END LOOP;
      END;
      $$
    `);
    await client.query(`
      UPDATE users
      SET role = CASE
        WHEN LOWER(role) = 'admin' THEN 'admin'
        WHEN LOWER(role) = 'teacher' THEN 'teacher'
        ELSE 'student'
      END
    `);
    await client.query("ALTER TABLE users ALTER COLUMN role SET DEFAULT 'student'");
    await client.query(`
      ALTER TABLE users
      ADD CONSTRAINT users_role_check
      CHECK (role IN ('admin', 'teacher', 'student'))
    `);
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        token_hash CHAR(64) NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

const PUBLIC_COLUMNS = "id, name, email, role, created_at";
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function createUser(name, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, terms_accepted_at)
VALUES ($1, $2, $3, NOW())
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash],
  );
  return result.rows[0];
}

export async function savePasswordResetToken(userId, tokenHash, expiresAt) {
  await pool.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id)
     DO UPDATE SET
       token_hash = EXCLUDED.token_hash,
       expires_at = EXCLUDED.expires_at,
       created_at = NOW()`,
    [userId, tokenHash, expiresAt],
  );
}

export async function deletePasswordResetToken(tokenHash) {
  await pool.query(
    "DELETE FROM password_reset_tokens WHERE token_hash = $1",
    [tokenHash],
  );
}

export async function hasValidPasswordResetToken(tokenHash) {
  const result = await pool.query(
    `SELECT 1
     FROM password_reset_tokens
     WHERE token_hash = $1 AND expires_at > NOW()`,
    [tokenHash],
  );
  return result.rowCount > 0;
}

export async function resetPasswordWithToken(tokenHash, passwordHash) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const token = await client.query(
      `SELECT user_id
       FROM password_reset_tokens
       WHERE token_hash = $1 AND expires_at > NOW()
       FOR UPDATE`,
      [tokenHash],
    );
    if (token.rowCount === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      passwordHash,
      token.rows[0].user_id,
    ]);
    await client.query("DELETE FROM password_reset_tokens WHERE user_id = $1", [
      token.rows[0].user_id,
    ]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
