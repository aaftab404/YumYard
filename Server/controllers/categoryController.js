
import pool from "../config/db.js";

// GET all categories
export const getCategories = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM categories ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            categories: result.rows
        });

    } catch (error) {
        console.error("Get categories error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch categories"
        });
    }
};

// ADD category
export const addCategory = async (req, res) => {
    try {
        const { name, image_url } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const result = await pool.query(
            `INSERT INTO categories (name, image_url)
             VALUES ($1, $2)
             RETURNING *`,
            [name.trim(), image_url || null]
        );

        res.status(201).json({
            success: true,
            message: "Category added successfully",
            category: result.rows[0]
        });

    } catch (error) {
        console.error("Add category error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to add category"
        });
    }
};

// UPDATE category
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, image_url } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const result = await pool.query(
            `UPDATE categories
             SET name = $1, image_url = $2
             WHERE id = $3
             RETURNING *`,
            [name.trim(), image_url || null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category: result.rows[0]
        });

    } catch (error) {
        console.error("Update category error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Category name already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update category"
        });
    }
};

// DELETE category
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM categories
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });

    } catch (error) {
        console.error("Delete category error:", error.message);

        if (error.code === "23503") {
            return res.status(409).json({
                success: false,
                message: "Cannot delete category because food items are assigned to it"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete category"
        });
    }
};
