import { Router } from "express";
import {
  createProperty,
  getProperties,
  getManagedProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  reviewProperty,
  updateAvailability,
  updateVisitSlots,
} from "../controllers/propertyController.js";
import { protect, optionalAuth, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", getProperties);
router.post("/", protect, authorize("owner"), createProperty);

// Must stay above "/:id", otherwise "manage" is read as an id
router.get("/manage", protect, authorize("admin", "owner", "agent"), getManagedProperties);

router.get("/:id", optionalAuth, getPropertyById);
router.put("/:id", protect, authorize("owner"), updateProperty);
router.delete("/:id", protect, authorize("owner", "admin"), deleteProperty);
router.patch("/:id/review", protect, authorize("admin"), reviewProperty);
router.patch("/:id/availability", protect, authorize("owner"), updateAvailability);
router.patch("/:id/visit-slots", protect, authorize("owner"), updateVisitSlots);

export default router;
