import { findById } from "../models/userModel.js";
import {
  createCredential,
  deleteCredentialByIdAndUserId,
  findCredentialById,
  findCredentialByIdAndUserId,
  findCredentialsByUserId,
  findProfessionalCredentialById,
  findProfessionalCredentials,
  updateCredentialByIdAndUserId,
} from "../models/credentialModel.js";
import { AppError } from "../utils/AppError.js";

async function getCurrentUser(req) {
  const user = await findById(req.userId);
  if (!user) throw new AppError("User not found", 404);
  return user;
}

function isProfessional(user) {
  return user.role === "USER" && user.profile_type === "PROFESSIONAL";
}

function isEmployer(user) {
  return user.role === "USER" && user.profile_type === "EMPLOYER";
}

function getCredentialId(req) {
  const rawId = req.params.id;
  const id = Number(rawId);
  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
    throw new AppError("Credential ID must be a positive integer", 400);
  }
  return id;
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function optionalText(value, field, maximumLength) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new AppError(`${field} must be a string`, 400);
  }
  const trimmed = value.trim();
  if (trimmed.length > maximumLength) {
    throw new AppError(`${field} must be ${maximumLength} characters or fewer`, 400);
  }
  return trimmed || null;
}

function getCredentialInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Credential details are required", 400);
  }

  const credentialName = body.credential_name;
  const issuingOrganization = body.issuing_organization;
  if (typeof credentialName !== "string" || !credentialName.trim()) {
    throw new AppError("Credential name is required", 400);
  }
  if (credentialName.trim().length > 150) {
    throw new AppError("Credential name must be 150 characters or fewer", 400);
  }
  if (typeof issuingOrganization !== "string" || !issuingOrganization.trim()) {
    throw new AppError("Issuing organization is required", 400);
  }
  if (issuingOrganization.trim().length > 150) {
    throw new AppError("Issuing organization must be 150 characters or fewer", 400);
  }
  if (!isValidDate(body.issue_date)) {
    throw new AppError("Issue date must be a valid date in YYYY-MM-DD format", 400);
  }

  const expiryDate = optionalText(body.expiry_date, "Expiry date", 10);
  if (expiryDate !== null && !isValidDate(expiryDate)) {
    throw new AppError("Expiry date must be a valid date in YYYY-MM-DD format", 400);
  }
  if (expiryDate && expiryDate < body.issue_date) {
    throw new AppError("Expiry date cannot be before the issue date", 400);
  }

  const credentialUrl = optionalText(body.credential_url, "Credential URL", 2048);
  if (credentialUrl) {
    try {
      const url = new URL(credentialUrl);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
    } catch {
      throw new AppError("Credential URL must be a valid HTTP or HTTPS URL", 400);
    }
  }

  return {
    credential_name: credentialName.trim(),
    issuing_organization: issuingOrganization.trim(),
    issue_date: body.issue_date,
    expiry_date: expiryDate,
    credential_id: optionalText(body.credential_id, "Credential ID", 100),
    credential_url: credentialUrl,
    description: optionalText(body.description, "Description", 4000),
  };
}

function requireCredentialReader(user) {
  if (user.role !== "ADMIN" && !isProfessional(user) && !isEmployer(user)) {
    throw new AppError("You do not have permission to view credentials", 403);
  }
}

export async function getCredentials(req, res) {
  const user = await getCurrentUser(req);
  requireCredentialReader(user);
  // Employers and admins follow the existing experience directory read scope.
  const credentials = isProfessional(user)
    ? await findCredentialsByUserId(user.id)
    : await findProfessionalCredentials();
  res.json(credentials);
}

export async function getCredentialById(req, res) {
  const user = await getCurrentUser(req);
  requireCredentialReader(user);
  const id = getCredentialId(req);
  const credential = isProfessional(user)
    ? await findCredentialByIdAndUserId(id, user.id)
    : user.role === "ADMIN"
      ? await findCredentialById(id)
      : await findProfessionalCredentialById(id);
  if (!credential) throw new AppError("Credential not found", 404);
  res.json(credential);
}

export async function createProfessionalCredential(req, res) {
  const user = await getCurrentUser(req);
  if (!isProfessional(user)) {
    throw new AppError("Only professional users can manage credentials", 403);
  }
  // Ownership always comes from the authenticated user, never from request data.
  const credential = await createCredential(user.id, getCredentialInput(req.body));
  res.status(201).json(credential);
}

export async function updateProfessionalCredential(req, res) {
  const user = await getCurrentUser(req);
  if (!isProfessional(user)) {
    throw new AppError("Only professional users can manage credentials", 403);
  }
  const id = getCredentialId(req);
  const credential = await updateCredentialByIdAndUserId(
    id,
    user.id,
    getCredentialInput(req.body),
  );
  if (!credential) throw new AppError("Credential not found", 404);
  res.json(credential);
}

export async function deleteProfessionalCredential(req, res) {
  const user = await getCurrentUser(req);
  if (!isProfessional(user)) {
    throw new AppError("Only professional users can manage credentials", 403);
  }
  const credential = await deleteCredentialByIdAndUserId(
    getCredentialId(req),
    user.id,
  );
  if (!credential) throw new AppError("Credential not found", 404);
  res.json({ message: "Credential deleted" });
}
