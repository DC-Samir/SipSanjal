import pool from "../config/db.js";

export async function getAdminDashboardData() {
  const [statistics, users, experiences, experienceCount] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*) AS total_users,
        COUNT(*) FILTER (
          WHERE role = 'USER' AND profile_type = 'PROFESSIONAL'
        ) AS total_professionals,
        COUNT(*) FILTER (
          WHERE role = 'USER' AND profile_type = 'EMPLOYER'
        ) AS total_employers,
        COUNT(*) FILTER (WHERE role = 'ADMIN') AS total_administrators,
        (
          SELECT COUNT(*)
          FROM opportunities
          WHERE status = 'OPEN' AND deadline >= CURRENT_DATE
        ) AS active_opportunities,
        (SELECT COUNT(*) FROM applications) AS total_applications
      FROM users
    `),
    pool.query(`
      SELECT id, name, email, role, profile_type, created_at
      FROM users
      ORDER BY created_at DESC, id DESC
      LIMIT 5
    `),
    pool.query(`
      SELECT
        e.id, e.user_id, e.company_name, e.job_title, e.country, e.created_at,
        u.name AS user_name, u.email AS user_email
      FROM hospitality_experiences AS e
      JOIN users AS u ON u.id = e.user_id
      ORDER BY e.created_at DESC, e.id DESC
      LIMIT 5
    `),
    pool.query(`
      SELECT COUNT(*) AS total_experiences
      FROM hospitality_experiences
    `),
  ]);

  const counts = statistics.rows[0];
  return {
    statistics: {
      totalUsers: Number(counts.total_users),
      totalProfessionals: Number(counts.total_professionals),
      totalEmployers: Number(counts.total_employers),
      activeOpportunities: Number(counts.active_opportunities),
      totalApplications: Number(counts.total_applications),
      totalExperiences: Number(experienceCount.rows[0].total_experiences),
      totalAdministrators: Number(counts.total_administrators),
    },
    recentUsers: users.rows,
    recentExperiences: experiences.rows,
  };
}
