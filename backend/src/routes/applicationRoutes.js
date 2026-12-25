import { Router } from "express";
import { submitApplication } from "../controllers/applicationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireProfile } from "../middleware/requireProfile.js";

const router = Router();

router.post("/", protect, requireProfile("PROFESSIONAL"), submitApplication);

export default router;
