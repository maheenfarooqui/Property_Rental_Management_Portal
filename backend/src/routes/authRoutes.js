import { Router } from "express";
import { register, login, demoLogin, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/demo", demoLogin);
router.get("/me", protect, getMe);

export default router;
