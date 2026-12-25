import { mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import multer from "multer";
import { EVIDENCE_STORAGE_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";

const MAX_EVIDENCE_SIZE = 10 * 1024 * 1024;
const allowedTypes = new Map([
  [".pdf", "application/pdf"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
]);

const evidenceStorage = multer.diskStorage({
  destination: async (_req, _file, callback) => {
    try {
      await mkdir(EVIDENCE_STORAGE_DIR, { recursive: true, mode: 0o700 });
      callback(null, EVIDENCE_STORAGE_DIR);
    } catch (error) {
      callback(error);
    }
  },
  filename: (_req, file, callback) => {
    callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const multerEvidenceUpload = multer({
  storage: evidenceStorage,
  limits: { fileSize: MAX_EVIDENCE_SIZE, files: 1, fields: 2, fieldSize: 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.get(extension) !== file.mimetype) {
      callback(new AppError("Choose a PDF, JPG, JPEG, or PNG file with a matching file type.", 400));
      return;
    }
    callback(null, true);
  },
});

export function uploadEvidenceDocument(req, res, next) {
  multerEvidenceUpload.single("document")(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return next(new AppError("Evidence files must be 10 MB or smaller.", 400));
    }
    if (error instanceof multer.MulterError) {
      return next(new AppError("Upload one evidence document at a time.", 400));
    }
    return next(error);
  });
}
