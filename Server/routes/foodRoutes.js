
import express from "express";

import {
    getFoods,
    getFoodById,
    addFood,
    updateFood,
    deleteFood,
    updateFoodAvailability,
} from "../controllers/foodController.js";

import {
    protect,
    adminOnly,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getFoods);
router.get("/:id", getFoodById);

// Admin-only routes with image upload
router.post(
    "/",
    protect,
    adminOnly,
    upload.single("image"),
    addFood
);

router.put(
    "/:id",
    protect,
    adminOnly,
    upload.single("image"),
    updateFood
);

router.delete("/:id", protect, adminOnly, deleteFood);

// Update food availability (Admin only)
router.patch(
    "/:id/availability",
    protect,
    adminOnly,
    updateFoodAvailability
);

export default router;
