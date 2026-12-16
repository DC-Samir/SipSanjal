import { findById } from "../models/userModel.js";
import {
  createExperience,
  deleteExperienceById,
  deleteExperienceByIdAndUserId,
  findAllExperiences,
  findExperienceById,
  findExperienceByIdAndUserId,
  findExperiencesByUserId,
  findProfessionalExperienceById,
  findProfessionalExperiences,
  updateExperienceById,
  updateExperienceByIdAndUserId,
} from "../models/hospitalityExperienceModel.js";
import { AppError } from "../utils/AppError.js";
import { validateExperience } from "../utils/experienceValidator.js";

async function getCurrentUser(req) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
}

function isProfessional(user) {
  return user.role === "USER" && user.profile_type === "PROFESSIONAL";
}

function isEmployer(user) {
  return user.role === "USER" && user.profile_type === "EMPLOYER";
}

function requireProfessional(user) {
  if (!isProfessional(user)) {
    throw new AppError(
      "Only professional users can manage hospitality experiences",
      403,
    );
  }
}

function requireExperienceReader(user) {
  if (
    user.role !== "ADMIN" &&
    !isProfessional(user) &&
    !isEmployer(user)
  ) {
    throw new AppError("You do not have permission to view experiences", 403);
  }
}

function getExperienceId(req) {
  const rawId = req.params.id;
  const id = Number(rawId);
  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
    throw new AppError("Experience ID must be a positive integer", 400);
  }
  return id;
}

function getSearchFilters(query) {
  const filters = {};
  for (const field of ["country", "job_title", "department"]) {
    const value = query[field];
    if (value === undefined) continue;
    if (typeof value !== "string") {
      throw new AppError(`${field} filter must be a string`, 400);
    }
    if (value.trim()) filters[field] = value.trim();
  }

  const rawSkills = query.skills;
  if (rawSkills !== undefined) {
    const skills = Array.isArray(rawSkills) ? rawSkills : [rawSkills];
    if (skills.some((skill) => typeof skill !== "string")) {
      throw new AppError("skills filter must contain strings", 400);
    }
    filters.skills = skills
      .flatMap((skill) => skill.split(","))
      .map((skill) => skill.trim())
      .filter(Boolean);
  }
  return filters;
}

function getExperienceInput(body) {
  return {
    country: body.country.trim(),
    company_name: body.company_name.trim(),
    department: body.department.trim(),
    job_title: body.job_title.trim(),
    start_date: body.start_date,
    end_date: body.end_date || null,
    currently_working: body.currently_working ?? false,
    responsibilities: body.responsibilities.trim(),
    skills: (body.skills ?? []).map((skill) => skill.trim()),
    certifications: (body.certifications ?? []).map((item) => item.trim()),
  };
}

export async function getExperiences(req, res) {
  const user = await getCurrentUser(req);
  requireExperienceReader(user);
  const filters = getSearchFilters(req.query);
  let experiences;
  if (user.role === "ADMIN") {
    experiences = await findAllExperiences(filters);
  } else if (isEmployer(user)) {
    experiences = await findProfessionalExperiences(filters);
  } else {
    experiences = await findExperiencesByUserId(user.id, filters);
  }
  res.json(experiences);
}

export async function getExperienceById(req, res) {
  const user = await getCurrentUser(req);
  requireExperienceReader(user);
  const id = getExperienceId(req);
  let experience;
  if (user.role === "ADMIN") {
    experience = await findExperienceById(id);
  } else if (isEmployer(user)) {
    experience = await findProfessionalExperienceById(id);
  } else {
    experience = await findExperienceByIdAndUserId(id, user.id);
  }
  if (!experience) {
    throw new AppError("Experience not found", 404);
  }
  res.json(experience);
}

export async function createProfessionalExperience(req, res) {
  const user = await getCurrentUser(req);
  requireProfessional(user);
  const error = validateExperience(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const experience = await createExperience(user.id, getExperienceInput(req.body));
  res.status(201).json(experience);
}

export async function updateProfessionalExperience(req, res) {
  const user = await getCurrentUser(req);
  if (user.role !== "ADMIN" && !isProfessional(user)) {
    throw new AppError(
      "Only professionals and administrators can update experiences",
      403,
    );
  }
  const error = validateExperience(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const id = getExperienceId(req);
  const input = getExperienceInput(req.body);
  const experience =
    user.role === "ADMIN"
      ? await updateExperienceById(id, input)
      : await updateExperienceByIdAndUserId(id, user.id, input);
  if (!experience) {
    throw new AppError("Experience not found", 404);
  }
  res.json(experience);
}

export async function deleteProfessionalExperience(req, res) {
  const user = await getCurrentUser(req);
  if (user.role !== "ADMIN" && !isProfessional(user)) {
    throw new AppError(
      "Only professionals and administrators can delete experiences",
      403,
    );
  }
  const id = getExperienceId(req);
  const experience =
    user.role === "ADMIN"
      ? await deleteExperienceById(id)
      : await deleteExperienceByIdAndUserId(id, user.id);
  if (!experience) {
    throw new AppError("Experience not found", 404);
  }
  res.json({ message: "Experience deleted" });
}
