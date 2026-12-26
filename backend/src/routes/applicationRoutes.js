import { Router } from "express";
import {
  listMyApplications,
  submitApplication,
} from "../controllers/applicationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireProfile } from "../middleware/requireProfile.js";

const router = Router();

router.get("/mine", protect, requireProfile("PROFESSIONAL"), listMyApplications);
router.post("/", protect, requireProfile("PROFESSIONAL"), submitApplication);

export default router;
