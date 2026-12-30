import express from "express";
import {
  getDashboardStats,
  getAdminPackages,
  getAdminBookings,
  updateBookingStatus,
  getAdminUsers,
  getAdminInquiries,
  updateInquiryStatus,
  getAdminReviews,
  updateReviewStatus,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Every /api/admin/* route requires valid JWT AND admin role
router.use(protect, authorizeRoles("admin"));

router.get("/stats", getDashboardStats);
router.get("/packages", getAdminPackages);
router.get("/bookings", getAdminBookings);
router.patch("/bookings/:id/status", updateBookingStatus);
router.get("/users", getAdminUsers);
router.get("/inquiries", getAdminInquiries);
router.patch("/inquiries/:id/status", updateInquiryStatus);
router.get("/reviews", getAdminReviews);
router.patch("/reviews/:id/status", updateReviewStatus);

export default router;
