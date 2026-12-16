import { Router } from "express";
import { createInquiry, getInquiries, updateInquiryStatus } from "../controllers/inquiryController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.post("/", authorize("tenant"), createInquiry);
router.get("/", getInquiries);
router.patch("/:id/status", authorize("owner", "agent", "tenant"), updateInquiryStatus);

export default router;
