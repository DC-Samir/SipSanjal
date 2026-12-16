import pool from "../config/db.js";
export async function createStudentsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS students (
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
course VARCHAR(100) NOT NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  await pool.query(`
CREATE UNIQUE INDEX IF NOT EXISTS students_name_course_unique
ON students (LOWER(name), LOWER(course))
`);
}
export async function seedStudents() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM students",
  );
  if (result.rows[0].count === 0) {
    await pool.query(
      "INSERT INTO students (name, course) VALUES ($1, $2), ($3, $4), ($5, $6)",
      ["Aayush", "Computing", "Sita", "Networking", "Ram", "Cybersecurity"],
    );
  }
}
export async function findAll({ course, search } = {}) {
  const conditions = [];
  const values = [];
  if (typeof course === "string" && course.trim()) {
    values.push(course.trim().toLowerCase());
    conditions.push(`LOWER(course) = $${values.length}`);
    if (typeof search === "string" && search.trim()) {
      values.push(`%${search.trim().toLowerCase()}%`);
      conditions.push(`LOWER(name) LIKE $${values.length}`);
    }
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT * FROM students ${where} ORDER BY id`,
    values,
  );
  return result.rows;
}
export async function findById(id) {
  const result = await pool.query("SELECT * FROM students WHERE id = $1", [id]);
  return result.rows[0];
}
export async function create(name, course) {
  const result = await pool.query(
    "INSERT INTO students (name, course) VALUES ($1, $2) RETURNING *",
    [name, course],
  );
  return result.rows[0];
}
export async function update(id, name, course) {
  const result = await pool.query(
    "UPDATE students SET name = $1, course = $2 WHERE id = $3 RETURNING *",
    [name, course, id],
  );
  return result.rows[0];
}
export async function remove(id) {
  const result = await pool.query(
    "DELETE FROM students WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
