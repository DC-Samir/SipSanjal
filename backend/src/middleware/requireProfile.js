import { findById } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";

export function requireProfile(type) {
  return async (req, res, next) => {
    const user = await findById(req.userId);
    if (user?.role !== "USER" || user.profile_type !== type) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}