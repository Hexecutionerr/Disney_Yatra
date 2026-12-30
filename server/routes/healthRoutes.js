import express from "express";
import mongoose from "mongoose";

const router = express.Router();

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

// @route   GET /api/health
// @desc    Check if the API server and database connection are healthy
// @access  Public
router.get("/", (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    message: "Disney Yatra API is running",
    database: DB_STATES[readyState] || "unknown",
  });
});

export default router;
