import { Router } from "express";
import { getDashboard, getUsers } from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/dashboard", protect, requireAdmin, getDashboard);
router.get("/users", protect, requireAdmin, getUsers);

export default router;
