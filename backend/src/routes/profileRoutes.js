import { Router } from "express";
import {
  deleteCurrentProfilePhoto,
  getCurrentProfilePhoto,
  uploadCurrentProfilePhoto,
} from "../controllers/profileController.js";
import { checkProfilePhotoSignature } from "../middleware/checkProfilePhotoSignature.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireProfilePhotoAccount } from "../middleware/requireProfilePhotoAccount.js";
import { uploadProfilePhoto } from "../middleware/profilePhotoUpload.js";

const router = Router();

router.get("/photo", protect, getCurrentProfilePhoto);

// Authorize before Multer writes anything to private storage.
router.post(
  "/photo",
  protect,
  requireProfilePhotoAccount,
  uploadProfilePhoto,
  checkProfilePhotoSignature,
  uploadCurrentProfilePhoto,
);
router.delete(
  "/photo",
  protect,
  requireProfilePhotoAccount,
  deleteCurrentProfilePhoto,
);

export default router;
