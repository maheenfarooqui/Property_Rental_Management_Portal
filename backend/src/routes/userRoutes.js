import { Router } from "express";
import { getUsers, createUser, updateUser, updateUserStatus } from "../controllers/userController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/", authorize("admin"), getUsers);
router.post("/", authorize("admin"), createUser);
router.put("/:id", updateUser); // own profile or admin, checked in the controller
router.patch("/:id/status", authorize("admin"), updateUserStatus);

export default router;
