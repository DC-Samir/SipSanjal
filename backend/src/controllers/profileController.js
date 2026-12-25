import { lstat } from "node:fs/promises";
import path from "node:path";
import {
  clearProfilePhotoReference,
  findProfilePhotoReference,
  replaceProfilePhotoReference,
} from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";
import {
  getProfilePhotoStoragePath,
  removeProfilePhotoFile,
} from "../utils/profilePhotoFiles.js";

export async function getCurrentProfilePhoto(req, res, next) {
  const filename = await findProfilePhotoReference(req.userId);
  if (!filename) {
    throw new AppError("Profile photo not found.", 404);
  }

  let filePath;
  try {
    filePath = getProfilePhotoStoragePath(filename);
  } catch {
    // Never return database contents or filesystem paths in an error response.
    throw new AppError("Profile photo not found.", 404);
  }

  let fileInfo;
  try {
    fileInfo = await lstat(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new AppError("Profile photo file not found.", 404);
    }
    throw error;
  }
  if (!fileInfo.isFile()) {
    throw new AppError("Profile photo file not found.", 404);
  }

  const extension = path.extname(filename).toLowerCase();
  const contentTypes = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
  };
  const contentType = contentTypes[extension];
  if (!contentType) {
    throw new AppError("Profile photo format is not supported.", 415);
  }

  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `inline; filename="profile-photo${extension}"`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  res.sendFile(filePath, (error) => {
    if (!error) return;
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    if (error.code === "ENOENT") {
      next(new AppError("Profile photo file not found.", 404));
      return;
    }
    next(error);
  });
}

export async function uploadCurrentProfilePhoto(req, res) {
  if (!req.file) {
    throw new AppError("Select a profile photo to upload.", 400);
  }

  // Validate the generated reference before storing it; do not persist req.file.path.
  getProfilePhotoStoragePath(req.file.filename);

  let result;
  try {
    result = await replaceProfilePhotoReference(req.userId, req.file.filename);
  } catch (error) {
    await removeProfilePhotoFile(req.file.filename);
    throw error;
  }

  if (!result) {
    await removeProfilePhotoFile(req.file.filename);
    throw new AppError("Only professional and employer profiles can upload a photo.", 403);
  }

  if (result.previousFilename && result.previousFilename !== req.file.filename) {
    try {
      await removeProfilePhotoFile(result.previousFilename);
    } catch (error) {
      // A cleanup failure should not undo a successful database update.
      console.error("Could not remove the replaced profile photo file:", error.message);
    }
  }

  res.status(200).json({
    message: "Profile photo uploaded",
    data: { profile_photo: result.filename },
  });
}

export async function deleteCurrentProfilePhoto(req, res) {
  const result = await clearProfilePhotoReference(req.userId);
  if (!result) {
    throw new AppError("Only professional and employer profiles can remove a photo.", 403);
  }

  if (result.previousFilename) {
    try {
      // The database reference is cleared before the private file is removed.
      await removeProfilePhotoFile(result.previousFilename);
    } catch (error) {
      console.error("Could not remove the deleted profile photo file:", error.message);
    }
  }

  res.json({ message: "Profile photo deleted" });
}
