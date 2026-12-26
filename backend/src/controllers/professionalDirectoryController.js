import { findById } from "../models/userModel.js";
import { findProfessionals } from "../models/professionalDirectoryModel.js";
import { AppError } from "../utils/AppError.js";

function parsePositiveInteger(value, name, fallback, maximum) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(`${name} must be a positive integer`, 400);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || (maximum && number > maximum)) {
    throw new AppError(`${name} is out of range`, 400);
  }
  return number;
}

function readTextFilter(query, field, maximumLength = 100) {
  const value = query[field];
  if (value === undefined) return "";
  if (typeof value !== "string") {
    throw new AppError(`${field} must be a string`, 400);
  }
  const trimmed = value.trim();
  if (trimmed.length > maximumLength) {
    throw new AppError(`${field} must be ${maximumLength} characters or fewer`, 400);
  }
  return trimmed;
}

export async function listProfessionals(req, res) {
  const user = await findById(req.userId);
  const isEmployer =
    user?.role === "USER" && user.profile_type === "EMPLOYER";
  // Keep the role check on the server even when the frontend route is protected too.
  if (!user || (user.role !== "ADMIN" && !isEmployer)) {
    throw new AppError("Employer or administrator access required", 403);
  }

  const page = parsePositiveInteger(req.query.page, "page", 1);
  const limit = parsePositiveInteger(req.query.limit, "limit", 10, 50);
  if (!Number.isSafeInteger((page - 1) * limit)) {
    throw new AppError("page is out of range", 400);
  }

  const search = readTextFilter(req.query, "search");
  const country = readTextFilter(req.query, "country");
  const job_title = readTextFilter(req.query, "job_title");
  const department = readTextFilter(req.query, "department");
  const rawSkills = readTextFilter(req.query, "skills", 500);
  const skills = rawSkills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
  if (skills.length > 10 || skills.some((skill) => skill.length > 50)) {
    throw new AppError("Use up to 10 skills, with 50 characters per skill", 400);
  }

  const result = await findProfessionals({
    search,
    country,
    job_title,
    department,
    skills,
    limit,
    offset: (page - 1) * limit,
  });
  res.json({
    data: result.rows,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  });
}
