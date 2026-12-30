import express from "express";
import {
  registerUser,
  loginUser,
  getMe,
  updateMe,
  getWishlist,
  toggleWishlist,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes (require valid JWT Bearer token)
router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/:packageId", protect, toggleWishlist);

export default router;
