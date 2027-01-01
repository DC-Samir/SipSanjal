import { Router } from "express";
import {
  getEmployerProfile,
  updateEmployerProfile,
} from "../controllers/employerProfileController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireProfile } from "../middleware/requireProfile.js";

const router = Router();
const employer = requireProfile("EMPLOYER");

router.use(protect);
router.get("/profile", employer, getEmployerProfile);
router.put("/profile", employer, updateEmployerProfile);

export default router;
