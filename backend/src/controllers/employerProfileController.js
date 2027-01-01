import {
  findByUserId,
  upsertEmployerProfile,
} from "../models/employerProfileModel.js";
import { AppError } from "../utils/AppError.js";

const OPTIONAL_FIELDS = {
  website: 255,
  industry: 100,
  company_size: 50,
  location: 150,
  contact_phone: 50,
  description: 5000,
};

function getEmployerProfileInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Employer profile details are required", 400);
  }

  const companyName = body.company_name;
  if (typeof companyName !== "string") {
    throw new AppError("Company name is required", 400);
  }

  const trimmedCompanyName = companyName.trim();
  if (trimmedCompanyName.length < 1 || trimmedCompanyName.length > 150) {
    throw new AppError("Company name must be between 1 and 150 characters", 400);
  }

  const profile = { company_name: trimmedCompanyName };
  for (const [field, maximumLength] of Object.entries(OPTIONAL_FIELDS)) {
    const value = body[field];
    if (value === undefined || value === null || value === "") {
      profile[field] = null;
      continue;
    }
    if (typeof value !== "string") {
      throw new AppError(`${field} must be a string or null`, 400);
    }

    const trimmedValue = value.trim();
    if (trimmedValue.length > maximumLength) {
      throw new AppError(
        `${field} must be ${maximumLength} characters or fewer`,
        400,
      );
    }
    profile[field] = trimmedValue || null;
  }

  if (profile.website !== null) {
    let website;
    try {
      website = new URL(profile.website);
    } catch {
      throw new AppError("Website must be a valid HTTP or HTTPS URL", 400);
    }
    if (
      !["http:", "https:"].includes(website.protocol) ||
      !website.hostname
    ) {
      throw new AppError("Website must be a valid HTTP or HTTPS URL", 400);
    }
  }

  return profile;
}

export async function getEmployerProfile(req, res) {
  const profile = await findByUserId(req.userId);
  if (!profile) {
    throw new AppError("Employer profile not found", 404);
  }

  res.json({
    message: "Employer profile retrieved",
    data: profile,
  });
}

export async function updateEmployerProfile(req, res) {
  const profileInput = getEmployerProfileInput(req.body);
  const profile = await upsertEmployerProfile(req.userId, profileInput);

  res.status(200).json({
    message: "Employer profile saved",
    data: profile,
  });
}
