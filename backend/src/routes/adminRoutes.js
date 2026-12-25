import { Router } from "express";
import {
  getDashboard,
  getUserById,
  getUsers,
} from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import {
  getApplicationDetailsForAdmin,
  listApplicationsForAdmin,
  updateApplicationStatusForAdmin,
} from "../controllers/applicationController.js";

const router = Router();

router.get("/dashboard", protect, requireAdmin, getDashboard);
router.get("/users", protect, requireAdmin, getUsers);
router.get("/users/:id", protect, requireAdmin, getUserById);
router.get("/applications", protect, requireAdmin, listApplicationsForAdmin);
router.get("/applications/:id", protect, requireAdmin, getApplicationDetailsForAdmin);
router.patch("/applications/:id/status", protect, requireAdmin, updateApplicationStatusForAdmin);

export default router;
