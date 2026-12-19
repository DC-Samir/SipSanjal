import { Router } from "express";
import { getDashboard } from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/dashboard", protect, requireAdmin, getDashboard);

export default router;
