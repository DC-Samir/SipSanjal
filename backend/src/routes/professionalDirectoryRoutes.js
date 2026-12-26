import { Router } from "express";
import { listProfessionals } from "../controllers/professionalDirectoryController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", listProfessionals);

export default router;
