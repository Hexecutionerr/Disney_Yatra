import express from "express";
import { recommendTrips } from "../controllers/aiController.js";

const router = express.Router();

// Public smart trip recommender endpoint backed by live MongoDB packages
router.post("/recommend", recommendTrips);

export default router;
