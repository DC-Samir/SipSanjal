import {
  findAllHospitalityEvidenceForReview,
  findHospitalityEvidenceById,
  updateHospitalityEvidenceVerification,
} from "../models/hospitalityEvidenceModel.js";
import { AppError } from "../utils/AppError.js";

const VERIFICATION_STATUSES = new Set(["PENDING", "VERIFIED", "REJECTED"]);

function parseEvidenceId(rawId) {
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    throw new AppError("Evidence ID must be a positive integer", 400);
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id)) {
    throw new AppError("Evidence ID must be a positive integer", 400);
  }
  return id;
}

export async function getEvidenceForReview(req, res) {
  const evidence = await findAllHospitalityEvidenceForReview();
  res.json({ message: "Evidence records retrieved", data: evidence });
}

export async function getEvidenceById(req, res) {
  const id = parseEvidenceId(req.params.id);
  const evidence = await findHospitalityEvidenceById(id);
  if (!evidence) {
    throw new AppError("Evidence record not found", 404);
  }
  res.json({ message: "Evidence record retrieved", data: evidence });
}

export async function updateEvidenceVerification(req, res) {
  const id = parseEvidenceId(req.params.id);
  const { verification_status: verificationStatus, admin_remarks: adminRemarks } =
    req.body ?? {};

  if (!VERIFICATION_STATUSES.has(verificationStatus)) {
    throw new AppError(
      "verification_status must be PENDING, VERIFIED, or REJECTED",
      400,
    );
  }
  if (
    adminRemarks !== undefined &&
    adminRemarks !== null &&
    typeof adminRemarks !== "string"
  ) {
    throw new AppError("admin_remarks must be a string or null", 400);
  }

  const evidence = await updateHospitalityEvidenceVerification(
    id,
    verificationStatus,
    adminRemarks?.trim() || null,
    req.userId,
  );
  if (!evidence) {
    throw new AppError("Evidence record not found", 404);
  }
  res.json({ message: "Evidence verification updated", data: evidence });
}
