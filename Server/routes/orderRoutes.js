import express from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  updateOrderItemReadiness,
  cancelMyOrder,
} from "../controllers/orderController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer routes
router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.patch("/my-orders/:id/cancel", protect, cancelMyOrder);


// Admin routes
router.get("/admin/all", protect, adminOnly, getAllOrders);

router.patch(
  "/admin/:id/status",
  protect,
  adminOnly,
  updateOrderStatus
);

router.patch(
  "/admin/:orderId/items/:itemId/readiness",
  protect,
  adminOnly,
  updateOrderItemReadiness
);

export default router;