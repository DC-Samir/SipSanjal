import { findById } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";

// ADMIN is intentionally excluded from the user profile-photo upload endpoint.
export async function requireProfilePhotoAccount(req, res, next) {
  const user = await findById(req.userId);
  if (!user) throw new AppError("User no longer exists", 401);
  if (
    user.role !== "USER" ||
    !["PROFESSIONAL", "EMPLOYER"].includes(user.profile_type)
  ) {
    throw new AppError("Only professional and employer profiles can upload a photo.", 403);
  }
  next();
}
