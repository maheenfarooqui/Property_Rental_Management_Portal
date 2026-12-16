import { Router } from "express";
import { createVisit, getVisits, updateVisitStatus } from "../controllers/visitController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.post("/", authorize("tenant"), createVisit);
router.get("/", getVisits);
router.patch("/:id/status", authorize("owner", "agent", "tenant"), updateVisitStatus);

export default router;
