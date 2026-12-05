import pool from "../config/db.js";

// Database Tables Initialization for Auth & Profiles
export async function createUsersTable() {
  // 1. Users Table (Strictly 2 Roles: ADMIN and USER)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
      profile_type VARCHAR(20) CHECK (profile_type IN ('PROFESSIONAL', 'EMPLOYER')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  // 2. Professionals Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS professionals (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      full_name VARCHAR(150) NOT NULL,
      phone VARCHAR(20),
      location VARCHAR(100),
      bio TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  // 3. Employers Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employers (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      company_name VARCHAR(150) NOT NULL,
      company_description TEXT,
      location VARCHAR(100),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

// Find user by email (used for login and duplicate check)
export async function findByEmail(email) {
  const result = await pool.query(
    `SELECT u.id, u.email, u.password_hash, u.role, u.profile_type, u.created_at,
            p.full_name, e.company_name
     FROM users u
     LEFT JOIN professionals p ON u.id = p.user_id
     LEFT JOIN employers e ON u.id = e.user_id
     WHERE u.email = $1`,
    [email]
  );
  return result.rows[0];
}

// Find user by ID (used for token auth)
export async function findById(id) {
  const result = await pool.query(
    `SELECT u.id, u.email, u.role, u.profile_type, u.created_at,
            p.full_name, e.company_name
     FROM users u
     LEFT JOIN professionals p ON u.id = p.user_id
     LEFT JOIN employers e ON u.id = e.user_id
     WHERE u.id = $1`,
    [id]
  );
  return result.rows[0];
}

// Register a new Normal User (role is ALWAYS 'USER') with their profile
export async function registerUserWithProfile({ name, email, passwordHash, profileType }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN"); // Transaction start

    // 1. Insert into users table
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, profile_type)
       VALUES ($1, $2, 'USER', $3)
       RETURNING id, email, role, profile_type, created_at`,
      [email, passwordHash, profileType]
    );

    const newUser = userResult.rows[0];

    // 2. Insert into respective profile table
    if (profileType === "PROFESSIONAL") {
      await client.query(
        `INSERT INTO professionals (user_id, full_name)
         VALUES ($1, $2)`,
        [newUser.id, name]
      );
    } else if (profileType === "EMPLOYER") {
      await client.query(
        `INSERT INTO employers (user_id, company_name)
         VALUES ($1, $2)`,
        [newUser.id, name]
      );
    }

    await client.query("COMMIT"); // Transaction commit

    return {
      ...newUser,
      name: name,
    };
  } catch (error) {
    await client.query("ROLLBACK"); // Rollback on error
    throw error;
  } finally {
    client.release();
  }
}