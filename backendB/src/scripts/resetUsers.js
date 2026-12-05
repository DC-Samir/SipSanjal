import pool from "../config/db.js";

try {
  await pool.query("DROP TABLE IF EXISTS professionals CASCADE");
  await pool.query("DROP TABLE IF EXISTS employers CASCADE");
  await pool.query("DROP TABLE IF EXISTS users CASCADE");
  console.log("All auth tables dropped. Restart the server to create fresh SipSanjaal tables.");
} catch (error) {
  console.error("Error dropping tables:", error);
} finally {
  await pool.end();
}