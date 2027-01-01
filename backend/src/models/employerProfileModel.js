import pool from "../config/db.js";

export async function createEmployerProfilesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employer_profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      company_name VARCHAR(150) NOT NULL,
      website VARCHAR(255),
      industry VARCHAR(100),
      company_size VARCHAR(50),
      location VARCHAR(150),
      description TEXT,
      contact_phone VARCHAR(50),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findByUserId(userId) {
  const result = await pool.query(
    "SELECT * FROM employer_profiles WHERE user_id = $1",
    [userId],
  );
  return result.rows[0];
}

export async function upsertEmployerProfile(userId, profile) {
  const result = await pool.query(
    `INSERT INTO employer_profiles (
       user_id, company_name, website, industry, company_size,
       location, description, contact_phone
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (user_id)
     DO UPDATE SET
       company_name = EXCLUDED.company_name,
       website = EXCLUDED.website,
       industry = EXCLUDED.industry,
       company_size = EXCLUDED.company_size,
       location = EXCLUDED.location,
       description = EXCLUDED.description,
       contact_phone = EXCLUDED.contact_phone,
       updated_at = NOW()
     RETURNING *`,
    [
      userId,
      profile.company_name,
      profile.website,
      profile.industry,
      profile.company_size,
      profile.location,
      profile.description,
      profile.contact_phone,
    ],
  );
  return result.rows[0];
}
