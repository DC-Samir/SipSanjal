import { Router } from "express";
import {
  getDashboard,
  getUserById,
  getUsers,
} from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/dashboard", protect, requireAdmin, getDashboard);
router.get("/users", protect, requireAdmin, getUsers);
router.get("/users/:id", protect, requireAdmin, getUserById);

export default router;
