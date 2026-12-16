import { Router } from "express";
import { assignAgent, getAssignments, getAvailableAgents } from "../controllers/assignmentController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.post("/", authorize("admin", "owner"), assignAgent);
router.get("/", authorize("admin", "owner", "agent"), getAssignments);
router.get("/agents", authorize("admin", "owner"), getAvailableAgents);

export default router;
