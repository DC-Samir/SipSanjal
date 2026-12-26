import { lstat } from "node:fs/promises";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import {
  findById,
  findProfilePhotoRequirementStatus,
} from "../models/userModel.js";
import { getProfilePhotoStoragePath } from "../utils/profilePhotoFiles.js";

function isAllowedDuringPhotoOnboarding(req) {
  const pathname = req.originalUrl?.split("?")[0];
  return (
    (req.method === "GET" && pathname === "/api/auth/me") ||
    (pathname === "/api/profile/photo" &&
      (req.method === "GET" || req.method === "POST"))
  );
}

export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  req.userId = decoded.id;
  if (!isAllowedDuringPhotoOnboarding(req)) {
    const user = await findProfilePhotoRequirementStatus(req.userId);
    const mustHavePhoto =
      user?.role === "USER" &&
      ["PROFESSIONAL", "EMPLOYER"].includes(user.profile_type);
    let hasProfilePhoto = Boolean(user?.profile_photo?.trim());
    if (mustHavePhoto && hasProfilePhoto) {
      let photoPath;
      try {
        photoPath = getProfilePhotoStoragePath(user.profile_photo);
      } catch {
        hasProfilePhoto = false;
      }
      if (photoPath) {
        try {
          const fileInfo = await lstat(photoPath);
          hasProfilePhoto = fileInfo.isFile();
        } catch (error) {
          if (error.code === "ENOENT") hasProfilePhoto = false;
          else throw error;
        }
      }
    }
    if (mustHavePhoto && !hasProfilePhoto) {
      throw new AppError(
        "Upload a profile photo to continue using SipSanjaal.",
        403,
      );
    }
  }
  next();
}

export async function requireAdmin(req, res, next) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  if (user.role !== "ADMIN") {
    throw new AppError("Administrator access required", 403);
  }
  req.user = user;
  next();
}
