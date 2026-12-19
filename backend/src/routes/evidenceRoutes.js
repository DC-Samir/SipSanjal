import { Router } from "express";
import {
  getEvidenceById,
  getEvidenceForReview,
  updateEvidenceVerification,
} from "../controllers/evidenceController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, requireAdmin);
router.get("/", getEvidenceForReview);
router.get("/:id", getEvidenceById);
router.patch("/:id/verification", updateEvidenceVerification);

export default router;
