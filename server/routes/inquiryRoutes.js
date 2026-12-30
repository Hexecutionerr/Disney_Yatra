import express from "express";
import { createInquiry } from "../controllers/inquiryController.js";
import { optionalProtect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route (automatically attaches user ID if a valid JWT is provided)
router.post("/", optionalProtect, createInquiry);

export default router;
