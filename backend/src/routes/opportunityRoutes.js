import { Router } from "express";
import * as c from "../controllers/opportunityController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import { requireProfile } from "../middleware/requireProfile.js";

const router = Router();
const employer = requireProfile("EMPLOYER");

router.use(protect);
// Keep admin management separate from employer-owned opportunity routes.
router.get("/admin", requireAdmin, c.listForAdmin);
router.patch("/admin/:id/status", requireAdmin, c.updateStatusForAdmin);
router.delete("/admin/:id", requireAdmin, c.deleteForAdmin);
router.get("/", c.listOpen);
router.get("/mine", employer, c.listMine);
router.post("/", employer, c.createOne);
router.put("/:id", employer, c.updateOne);
router.delete("/:id", employer, c.deleteOne);

export default router;
