import { Router } from "express";
import {
  createProfessionalExperience,
  deleteProfessionalExperience,
  getExperienceById,
  getExperiences,
  updateProfessionalExperience,
} from "../controllers/experienceController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", getExperiences);
router.get("/:id", getExperienceById);
router.post("/", createProfessionalExperience);
router.put("/:id", updateProfessionalExperience);
router.delete("/:id", deleteProfessionalExperience);

export default router;
