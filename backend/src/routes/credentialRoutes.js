import { Router } from "express";
import {
  createProfessionalCredential,
  deleteProfessionalCredential,
  getCredentialById,
  getCredentials,
  updateProfessionalCredential,
} from "../controllers/credentialController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", getCredentials);
router.get("/:id", getCredentialById);
router.post("/", createProfessionalCredential);
router.put("/:id", updateProfessionalCredential);
router.delete("/:id", deleteProfessionalCredential);

export default router;
