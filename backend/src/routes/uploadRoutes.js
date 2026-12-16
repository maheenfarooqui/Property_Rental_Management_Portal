import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { getUploadAuth } from "../utils/imagekit.js";

const router = Router();

// GET /api/upload/auth  (any logged-in user, because everyone can have a profile picture)
router.get("/auth", protect, (req, res) => res.json(getUploadAuth()));

export default router;
