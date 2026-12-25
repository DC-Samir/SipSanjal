import { mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import multer from "multer";
import { PROFILE_PHOTO_STORAGE_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";

const MAX_PROFILE_PHOTO_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

const profilePhotoStorage = multer.diskStorage({
  destination: async (_req, _file, callback) => {
    try {
      await mkdir(PROFILE_PHOTO_STORAGE_DIR, { recursive: true, mode: 0o700 });
      callback(null, PROFILE_PHOTO_STORAGE_DIR);
    } catch (error) {
      callback(error);
    }
  },
  filename: (_req, file, callback) => {
    // Keep only the validated extension; never use the user-provided filename.
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

const multerProfilePhotoUpload = multer({
  storage: profilePhotoStorage,
  limits: { fileSize: MAX_PROFILE_PHOTO_SIZE, files: 1, fields: 1, fieldSize: 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.get(extension) !== file.mimetype) {
      callback(new AppError("Choose a JPEG, PNG, or WebP image with a matching file type.", 400));
      return;
    }
    callback(null, true);
  },
});

// Intended for a future protected professional/employer profile-photo route.
export function uploadProfilePhoto(req, res, next) {
  multerProfilePhotoUpload.single("photo")(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return next(new AppError("Profile photos must be 5 MB or smaller.", 400));
    }
    if (error instanceof multer.MulterError) {
      return next(new AppError("Upload one profile photo at a time.", 400));
    }
    return next(error);
  });
}
