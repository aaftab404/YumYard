
import express from "express";

import {
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
} from "../controllers/categoryController.js";

import {
    protect,
    adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getCategories);

// Admin-only routes
router.post("/", protect, adminOnly, addCategory);
router.put("/:id", protect, adminOnly, updateCategory);
router.delete("/:id", protect, adminOnly, deleteCategory);

export default router;
