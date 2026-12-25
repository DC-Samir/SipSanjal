import {
  createHospitalityEvidence,
  findHospitalityEvidenceByProfessionalId,
} from "../models/hospitalityEvidenceModel.js";
import { findExperienceByIdAndUserId } from "../models/hospitalityExperienceModel.js";
import { AppError } from "../utils/AppError.js";
import { removeEvidenceFile } from "../utils/files.js";
import { findById } from "../models/userModel.js";

function getExperienceId(req) {
  const rawId = req.params.id;
  const id = Number(rawId);
  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
    throw new AppError("Experience ID must be a positive integer", 400);
  }
  return id;
}

export async function requireProfessionalEvidenceProfile(req, res, next) {
  const user = await findById(req.userId);
  if (user?.role !== "USER" || user.profile_type !== "PROFESSIONAL") {
    throw new AppError("Only professional users can upload experience evidence.", 403);
  }
  next();
}

// Check ownership before Multer writes a file to disk.
export async function requireOwnedProfessionalExperience(req, res, next) {
  const experienceId = getExperienceId(req);
  const experience = await findExperienceByIdAndUserId(experienceId, req.userId);
  if (!experience) {
    throw new AppError("Experience not found", 404);
  }
  req.experienceId = experienceId;
  next();
}

export async function getEvidenceForProfessionalExperience(req, res) {
  const evidence = await findHospitalityEvidenceByProfessionalId(req.userId);
  res.json({
    message: "Experience evidence retrieved",
    data: evidence.filter((record) => record.experience_id === req.experienceId),
  });
}

export async function uploadProfessionalEvidence(req, res) {
  if (!req.file) {
    throw new AppError("Select an evidence document to upload.", 400);
  }

  const documentTitle = typeof req.body.document_title === "string"
    ? req.body.document_title.trim()
    : "";
  const documentType = typeof req.body.document_type === "string"
    ? req.body.document_type.trim()
    : "";
  if (!documentTitle || documentTitle.length > 200) {
    await removeEvidenceFile(req.file.filename);
    throw new AppError("Enter an evidence title between 1 and 200 characters.", 400);
  }
  if (!documentType || documentType.length > 80) {
    await removeEvidenceFile(req.file.filename);
    throw new AppError("Choose a valid evidence type.", 400);
  }

  try {
    const evidence = await createHospitalityEvidence(
      req.userId,
      req.experienceId,
      {
        document_title: documentTitle,
        document_type: documentType,
        file_path: req.file.filename,
      },
    );
    if (!evidence) throw new AppError("Experience not found", 404);

    // The model returns public metadata only, so the stored filename stays private.
    res.status(201).json({ message: "Evidence uploaded successfully", data: evidence });
  } catch (error) {
    await removeEvidenceFile(req.file.filename);
    throw error;
  }
}
