import pool from "../config/db.js";

export async function createOpportunitiesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS opportunities (
      id SERIAL PRIMARY KEY,
      employer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      position VARCHAR(150) NOT NULL,
      description TEXT NOT NULL,
      required_experience INTEGER NOT NULL DEFAULT 0,
      required_skills TEXT,
      location VARCHAR(150) NOT NULL,
      salary VARCHAR(100),
      deadline DATE NOT NULL,
      status VARCHAR(10) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const values = (d) => [d.position, d.description, d.required_experience || 0,
  d.required_skills || null, d.location, d.salary || null, d.deadline, d.status || "OPEN"];

export async function findOpen() {
  const { rows } = await pool.query(
    "SELECT * FROM opportunities WHERE status = 'OPEN' AND deadline >= CURRENT_DATE ORDER BY created_at DESC");
  return rows;
}
export async function findByEmployer(employerId) {
  const { rows } = await pool.query(
    "SELECT * FROM opportunities WHERE employer_id = $1 ORDER BY created_at DESC", [employerId]);
  return rows;
}

export async function findAllForAdmin({ search, status, limit, offset }) {
  const [opportunities, count] = await Promise.all([
    pool.query(
      `SELECT opportunity.id, opportunity.employer_id, opportunity.position,
              opportunity.description, opportunity.required_experience,
              opportunity.required_skills, opportunity.location, opportunity.salary,
              opportunity.deadline, opportunity.status, opportunity.created_at,
              employer.name AS employer_name, employer.email AS employer_email,
              CASE
                WHEN opportunity.status = 'CLOSED' THEN 'CLOSED'
                WHEN opportunity.deadline < CURRENT_DATE THEN 'EXPIRED'
                ELSE 'OPEN'
              END AS display_status
       FROM opportunities AS opportunity
       JOIN users AS employer ON employer.id = opportunity.employer_id
       WHERE ($1 = '' OR opportunity.position ILIKE '%' || $1 || '%'
              OR opportunity.location ILIKE '%' || $1 || '%'
              OR employer.name ILIKE '%' || $1 || '%'
              OR employer.email ILIKE '%' || $1 || '%')
         AND ($2 = 'ALL' OR
              CASE
                WHEN opportunity.status = 'CLOSED' THEN 'CLOSED'
                WHEN opportunity.deadline < CURRENT_DATE THEN 'EXPIRED'
                ELSE 'OPEN'
              END = $2)
       ORDER BY opportunity.created_at DESC, opportunity.id DESC
       LIMIT $3 OFFSET $4`,
      [search, status, limit, offset],
    ),
    pool.query(
      `SELECT COUNT(*)::INTEGER AS total
       FROM opportunities AS opportunity
       JOIN users AS employer ON employer.id = opportunity.employer_id
       WHERE ($1 = '' OR opportunity.position ILIKE '%' || $1 || '%'
              OR opportunity.location ILIKE '%' || $1 || '%'
              OR employer.name ILIKE '%' || $1 || '%'
              OR employer.email ILIKE '%' || $1 || '%')
         AND ($2 = 'ALL' OR
              CASE
                WHEN opportunity.status = 'CLOSED' THEN 'CLOSED'
                WHEN opportunity.deadline < CURRENT_DATE THEN 'EXPIRED'
                ELSE 'OPEN'
              END = $2)`,
      [search, status],
    ),
  ]);
  return { rows: opportunities.rows, total: count.rows[0].total };
}

export async function updateStatusByAdmin(id, status) {
  const { rows } = await pool.query(
    `UPDATE opportunities
     SET status = $2
     WHERE id = $1
     RETURNING id, employer_id, position, deadline, status, created_at,
       CASE
         WHEN status = 'CLOSED' THEN 'CLOSED'
         WHEN deadline < CURRENT_DATE THEN 'EXPIRED'
         ELSE 'OPEN'
       END AS display_status`,
    [id, status],
  );
  return rows[0];
}

export async function removeByAdmin(id) {
  const { rows } = await pool.query(
    "DELETE FROM opportunities WHERE id = $1 RETURNING id", [id]);
  return rows[0];
}

export async function create(employerId, data) {
  const { rows } = await pool.query(
    `INSERT INTO opportunities (position, description, required_experience, required_skills,
      location, salary, deadline, status, employer_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`, [...values(data), employerId]);
  return rows[0];
}
export async function update(id, employerId, data) {
  const { rows } = await pool.query(
    `UPDATE opportunities SET position=$1, description=$2, required_experience=$3,
      required_skills=$4, location=$5, salary=$6, deadline=$7, status=$8
     WHERE id=$9 AND employer_id=$10 RETURNING *`, [...values(data), id, employerId]);
  return rows[0];
}
export async function remove(id, employerId) {
  const { rows } = await pool.query(
    "DELETE FROM opportunities WHERE id=$1 AND employer_id=$2 RETURNING id", [id, employerId]);
  return rows[0];
}
