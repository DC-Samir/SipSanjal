import { Router } from "express";
import {
  listSavedOpportunities,
  saveOpportunity,
  unsaveOpportunity,
} from "../controllers/savedOpportunityController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireProfile } from "../middleware/requireProfile.js";

const router = Router();

router.use(protect, requireProfile("PROFESSIONAL"));
router.get("/", listSavedOpportunities);
router.post("/:opportunityId", saveOpportunity);
router.delete("/:opportunityId", unsaveOpportunity);

export default router;
