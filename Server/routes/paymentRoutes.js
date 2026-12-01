import express from "express";

import {
  createPhonePePayment,
  verifyPhonePePayment,
} from "../controllers/paymentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer payment routes
router.post("/create", protect, createPhonePePayment);

router.get(
  "/verify/:merchantOrderId",
  protect,
  verifyPhonePePayment
);

export default router;