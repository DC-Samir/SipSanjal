import { Router } from "express";
import {
  createProfessionalExperience,
  deleteProfessionalExperience,
  getExperienceById,
  getExperiences,
  updateProfessionalExperience,
} from "../controllers/experienceController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadEvidenceDocument } from "../middleware/upload.js";
import { checkEvidenceFileSignature } from "../middleware/checkFileSignature.js";
import {
  getEvidenceForProfessionalExperience,
  requireProfessionalEvidenceProfile,
  requireOwnedProfessionalExperience,
  uploadProfessionalEvidence,
} from "../controllers/professionalEvidenceController.js";

const router = Router();

router.use(protect);
router.get(
  "/:id/evidence",
  requireProfessionalEvidenceProfile,
  requireOwnedProfessionalExperience,
  getEvidenceForProfessionalExperience,
);
router.post(
  "/:id/evidence",
  requireProfessionalEvidenceProfile,
  requireOwnedProfessionalExperience,
  uploadEvidenceDocument,
  checkEvidenceFileSignature,
  uploadProfessionalEvidence,
);
router.get("/", getExperiences);
router.get("/:id", getExperienceById);
router.post("/", createProfessionalExperience);
router.put("/:id", updateProfessionalExperience);
router.delete("/:id", deleteProfessionalExperience);

export default router;
