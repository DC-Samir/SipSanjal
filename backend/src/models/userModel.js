import { timingSafeEqual } from "node:crypto";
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
        role VARCHAR(20) NOT NULL DEFAULT 'USER',
        profile_type VARCHAR(20),
        profile_photo VARCHAR(255),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        terms_accepted_at TIMESTAMPTZ
      )
    `);
    await client.query(
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(100)",
    );
    await client.query(
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_type VARCHAR(20)",
    );
    // Keep this idempotent so existing databases gain the nullable photo reference safely.
    await client.query(
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo VARCHAR(255)",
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
        WHEN LOWER(role) = 'admin' THEN 'ADMIN'
        ELSE 'USER'
      END
    `);
    await client.query("ALTER TABLE users ALTER COLUMN role SET DEFAULT 'USER'");
    await client.query(`
      ALTER TABLE users
      ADD CONSTRAINT users_role_check
      CHECK (role IN ('ADMIN', 'USER'))
    `);
    await client.query(`
      ALTER TABLE users
      DROP CONSTRAINT IF EXISTS users_profile_type_check
    `);
    await client.query(`
      ALTER TABLE users
      ADD CONSTRAINT users_profile_type_check
      CHECK (profile_type IN ('PROFESSIONAL', 'EMPLOYER'))
    `);
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS password_reset_otps (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        otp_hash VARCHAR(64),
        expires_at TIMESTAMPTZ NOT NULL,
        resend_after TIMESTAMPTZ NOT NULL,
        attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
        reset_token_hash VARCHAR(64) UNIQUE,
        reset_token_expires_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK ((reset_token_hash IS NULL) = (reset_token_expires_at IS NULL))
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

const PUBLIC_COLUMNS = "id, name, email, role, profile_type, created_at";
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

export async function replaceProfilePhotoReference(userId, filename) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const current = await client.query(
      `SELECT profile_photo
       FROM users
       WHERE id = $1
         AND role = 'USER'
         AND profile_type IN ('PROFESSIONAL', 'EMPLOYER')
       FOR UPDATE`,
      [userId],
    );
    if (current.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      "UPDATE users SET profile_photo = $2 WHERE id = $1",
      [userId, filename],
    );
    await client.query("COMMIT");
    return { previousFilename: current.rows[0].profile_photo, filename };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function findProfilePhotoReference(userId) {
  const result = await pool.query(
    "SELECT profile_photo FROM users WHERE id = $1",
    [userId],
  );
  return result.rows[0]?.profile_photo ?? null;
}

// This internal helper returns the reference only to backend middleware, never to an API response.
export async function findProfilePhotoRequirementStatus(userId) {
  const result = await pool.query(
    `SELECT role, profile_type, profile_photo
     FROM users
     WHERE id = $1`,
    [userId],
  );
  return result.rows[0];
}

export async function clearProfilePhotoReference(userId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const current = await client.query(
      `SELECT profile_photo
       FROM users
       WHERE id = $1
         AND role = 'USER'
         AND profile_type IN ('PROFESSIONAL', 'EMPLOYER')
       FOR UPDATE`,
      [userId],
    );
    if (current.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      "UPDATE users SET profile_photo = NULL WHERE id = $1",
      [userId],
    );
    await client.query("COMMIT");
    return { previousFilename: current.rows[0].profile_photo };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function listUsers({ page, limit, search, role, profileType }) {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(name ILIKE $${values.length} OR email ILIKE $${values.length})`);
  }
  if (role) {
    values.push(role);
    conditions.push(`role = $${values.length}`);
  }
  if (profileType) {
    values.push(profileType);
    conditions.push(`profile_type = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM users ${where}`,
    values,
  );
  const total = countResult.rows[0].total;
  const offset = (page - 1) * limit;
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}
     FROM users
     ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );
  return { users: result.rows, total };
}

export async function createUser(
  name,
  email,
  passwordHash,
  profileType,
  termsAccepted,
) {
  const result = await pool.query(
    `INSERT INTO users (
       name, email, password_hash, role, profile_type, terms_accepted_at
     )
     VALUES (
       $1, $2, $3, 'USER', $4,
       CASE WHEN $5::boolean THEN NOW() ELSE NULL END
     )
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, profileType, termsAccepted],
  );
  return result.rows[0];
}

export async function upsertAdmin(name, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, profile_type)
     VALUES ($1, $2, $3, 'ADMIN', NULL)
     ON CONFLICT (email)
     DO UPDATE SET
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       role = 'ADMIN',
       profile_type = NULL
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash],
  );
  return result.rows[0];
}

export async function issuePasswordResetOtp(
  userId,
  otpHash,
  expiresInSeconds,
  resendCooldownSeconds,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock($1::bigint)", [userId]);

    const existing = await client.query(
      `SELECT resend_after <= NOW() AS can_resend
       FROM password_reset_otps
       WHERE user_id = $1
       FOR UPDATE`,
      [userId],
    );
    if (existing.rowCount > 0 && !existing.rows[0].can_resend) {
      await client.query("COMMIT");
      return false;
    }

    await client.query(
      `INSERT INTO password_reset_otps (
         user_id, otp_hash, expires_at, resend_after, attempts,
         reset_token_hash, reset_token_expires_at, created_at
       )
       VALUES (
         $1, $2,
         NOW() + ($3::double precision * INTERVAL '1 second'),
         NOW() + ($4::double precision * INTERVAL '1 second'),
         0, NULL, NULL, NOW()
       )
       ON CONFLICT (user_id)
       DO UPDATE SET
         otp_hash = EXCLUDED.otp_hash,
         expires_at = EXCLUDED.expires_at,
         resend_after = EXCLUDED.resend_after,
         attempts = 0,
         reset_token_hash = NULL,
         reset_token_expires_at = NULL,
         created_at = NOW()`,
      [userId, otpHash, expiresInSeconds, resendCooldownSeconds],
    );
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deletePasswordResetOtp(userId, otpHash) {
  await pool.query(
    "DELETE FROM password_reset_otps WHERE user_id = $1 AND otp_hash = $2",
    [userId, otpHash],
  );
}

export async function verifyPasswordResetOtp(
  userId,
  otpHash,
  resetTokenHash,
  resetTokenTtlSeconds,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `SELECT otp_hash, expires_at <= NOW() AS expired, attempts
       FROM password_reset_otps
       WHERE user_id = $1
       FOR UPDATE`,
      [userId],
    );
    if (result.rowCount === 0) {
      await client.query("COMMIT");
      return false;
    }

    const record = result.rows[0];
    if (
      !record.otp_hash ||
      record.attempts >= 5 ||
      record.expired
    ) {
      if (record.otp_hash && record.expired) {
        await client.query(
          "UPDATE password_reset_otps SET otp_hash = NULL WHERE user_id = $1",
          [userId],
        );
      }
      await client.query("COMMIT");
      return false;
    }

    const storedHash = Buffer.from(record.otp_hash, "hex");
    const submittedHash = Buffer.from(otpHash, "hex");
    const matches =
      storedHash.length === submittedHash.length &&
      timingSafeEqual(storedHash, submittedHash);

    if (!matches) {
      const attempts = record.attempts + 1;
      await client.query(
        `UPDATE password_reset_otps
         SET attempts = $2,
             otp_hash = CASE WHEN $2 >= 5 THEN NULL ELSE otp_hash END
         WHERE user_id = $1`,
        [userId, attempts],
      );
      await client.query("COMMIT");
      return false;
    }

    await client.query(
      `UPDATE password_reset_otps
       SET otp_hash = NULL,
           reset_token_hash = $2,
           reset_token_expires_at =
             NOW() + ($3::double precision * INTERVAL '1 second')
       WHERE user_id = $1`,
      [userId, resetTokenHash, resetTokenTtlSeconds],
    );
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function hasValidOtpResetAuthorization(resetTokenHash) {
  const result = await pool.query(
    `SELECT 1
     FROM password_reset_otps
     WHERE reset_token_hash = $1 AND reset_token_expires_at > NOW()`,
    [resetTokenHash],
  );
  return result.rowCount > 0;
}

export async function resetPasswordWithOtpAuthorization(
  resetTokenHash,
  passwordHash,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const token = await client.query(
      `SELECT user_id
       FROM password_reset_otps
       WHERE reset_token_hash = $1
         AND reset_token_expires_at > NOW()
       FOR UPDATE`,
      [resetTokenHash],
    );
    if (token.rowCount === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    const userId = token.rows[0].user_id;
    await client.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      passwordHash,
      userId,
    ]);
    await client.query("DELETE FROM password_reset_otps WHERE user_id = $1", [
      userId,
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
