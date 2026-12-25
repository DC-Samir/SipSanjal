import { lstat } from "node:fs/promises";
import path from "node:path";
import {
  findAllHospitalityEvidenceForReview,
  findHospitalityEvidenceById,
  findHospitalityEvidenceStoredFilenameById,
  updateHospitalityEvidenceVerification,
} from "../models/hospitalityEvidenceModel.js";
import { AppError } from "../utils/AppError.js";
import { getEvidenceStoragePath } from "../utils/files.js";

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
  const page = parseEvidenceListInteger(req.query.page, "page", 1);
  const limit = parseEvidenceListInteger(req.query.limit, "limit", 10, 100);
  if (!Number.isSafeInteger((page - 1) * limit)) {
    throw new AppError("page is out of range", 400);
  }

  const result = await findAllHospitalityEvidenceForReview({
    limit,
    offset: (page - 1) * limit,
  });
  res.json({
    message: "Evidence records retrieved",
    data: result.rows,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
      statusCounts: { PENDING: result.pendingTotal },
    },
  });
}

function parseEvidenceListInteger(value, name, defaultValue, maximum) {
  if (value === undefined) return defaultValue;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(`${name} must be a positive integer`, 400);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || (maximum && parsed > maximum)) {
    throw new AppError(`${name} is out of range`, 400);
  }
  return parsed;
}

export async function getEvidenceById(req, res) {
  const id = parseEvidenceId(req.params.id);
  const evidence = await findHospitalityEvidenceById(id);
  if (!evidence) {
    throw new AppError("Evidence record not found", 404);
  }
  res.json({ message: "Evidence record retrieved", data: evidence });
}

export async function getEvidenceDocument(req, res, next) {
  const id = parseEvidenceId(req.params.id);
  const storedFilename = await findHospitalityEvidenceStoredFilenameById(id);
  if (!storedFilename) {
    throw new AppError("Evidence document not found", 404);
  }

  let filePath;
  try {
    filePath = getEvidenceStoragePath(storedFilename);
  } catch {
    // Treat invalid database values like missing documents without revealing stored paths.
    throw new AppError("Evidence document not found", 404);
  }

  let fileInfo;
  try {
    fileInfo = await lstat(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new AppError("Evidence document file not found", 404);
    }
    throw error;
  }
  if (!fileInfo.isFile()) {
    throw new AppError("Evidence document file not found", 404);
  }

  const extension = path.extname(storedFilename).toLowerCase();
  const contentTypes = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
  };
  const contentType = contentTypes[extension];
  if (!contentType) {
    throw new AppError("This evidence document format is not supported", 415);
  }

  const download = req.query.download === "true";
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `${download ? "attachment" : "inline"}; filename="evidence-${id}${extension}"`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  res.sendFile(filePath, (error) => {
    if (!error) return;
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    if (error.code === "ENOENT") {
      next(new AppError("Evidence document file not found", 404));
      return;
    }
    next(error);
  });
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
