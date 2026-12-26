import pool from "../config/db.js";

const SAVED_OPPORTUNITY_COLUMNS = `
  saved.id AS saved_id,
  saved.user_id,
  saved.opportunity_id,
  saved.created_at AS saved_at,
  opportunity.id AS id,
  opportunity.position,
  opportunity.description,
  opportunity.required_experience,
  opportunity.required_skills,
  opportunity.location,
  opportunity.salary,
  opportunity.deadline,
  opportunity.status
`;

export async function createSavedOpportunitiesTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS saved_opportunities (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT saved_opportunities_user_opportunity_unique
          UNIQUE (user_id, opportunity_id)
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS saved_opportunities_user_id_idx
      ON saved_opportunities (user_id)
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function findSavedOpportunitiesByUserId(userId) {
  const result = await pool.query(
    `SELECT ${SAVED_OPPORTUNITY_COLUMNS}
     FROM saved_opportunities AS saved
     JOIN opportunities AS opportunity ON opportunity.id = saved.opportunity_id
     WHERE saved.user_id = $1
     ORDER BY saved.created_at DESC, saved.id DESC`,
    [userId],
  );
  return result.rows;
}

export async function findOpportunityById(opportunityId) {
  const result = await pool.query(
    "SELECT id FROM opportunities WHERE id = $1",
    [opportunityId],
  );
  return result.rows[0];
}

export async function saveOpportunityForUser(userId, opportunityId) {
  const result = await pool.query(
    `INSERT INTO saved_opportunities (user_id, opportunity_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, opportunity_id) DO NOTHING
     RETURNING id`,
    [userId, opportunityId],
  );
  return result.rows[0];
}

export async function removeSavedOpportunityForUser(userId, opportunityId) {
  const result = await pool.query(
    `DELETE FROM saved_opportunities
     WHERE user_id = $1 AND opportunity_id = $2
     RETURNING id`,
    [userId, opportunityId],
  );
  return result.rows[0];
}
