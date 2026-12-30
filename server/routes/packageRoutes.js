import express from "express";
import {
  getPackages,
  getPackageBySlugOrId,
  createPackage,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getPackages);
router.get("/:slug", getPackageBySlugOrId);

// Admin-only routes
router.post("/", protect, authorizeRoles("admin"), createPackage);
router.put("/:id", protect, authorizeRoles("admin"), updatePackage);
router.delete("/:id", protect, authorizeRoles("admin"), deletePackage);

export default router;
