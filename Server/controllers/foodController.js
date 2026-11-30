
import pool from "../config/db.js";
import cloudinary from "../config/cloudinary.js";

// Upload image buffer to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "yummyard/foods",
                resource_type: "image",
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};


// Extract Cloudinary public ID from image URL
const getPublicId = (imageUrl) => {
    if (!imageUrl || !imageUrl.includes("res.cloudinary.com")) {
        return null;
    }

    try {
        const pathname = new URL(imageUrl).pathname;
        const uploadIndex = pathname.indexOf("/upload/");

        if (uploadIndex === -1) return null;

        let publicId = pathname.substring(uploadIndex + 8);

        // Remove version number
        publicId = publicId.replace(/^v\d+\//, "");

        // Remove file extension
        publicId = publicId.replace(/\.[^/.]+$/, "");

        return decodeURIComponent(publicId);
    } catch {
        return null;
    }
};

// Delete image from Cloudinary
const deleteCloudinaryImage = async (imageUrl) => {
    const publicId = getPublicId(imageUrl);

    if (!publicId) return;

    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.error("Cloudinary deletion error:", error.message);
    }
};

// GET all food items
export const getFoods = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                foods.*,
                categories.name AS category_name
            FROM foods
            LEFT JOIN categories
                ON foods.category_id = categories.id
            ORDER BY foods.id DESC
        `);

        res.status(200).json({
            success: true,
            foods: result.rows,
        });
    } catch (error) {
        console.error("Get foods error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food items",
        });
    }
};

// GET single food item
export const getFoodById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT * FROM foods WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found",
            });
        }

        res.status(200).json({
            success: true,
            food: result.rows[0],
        });
    } catch (error) {
        console.error("Get food error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food item",
        });
    }
};

// ADD food item
export const addFood = async (req, res) => {
    let uploadedImage = null;

    try {
        const {
            name,
            description,
            price,
            image_url,
            category_id,
            is_available,
        } = req.body;

        if (!name || price === undefined || price === "" || !category_id) {
            return res.status(400).json({
                success: false,
                message: "Name, price and category are required",
            });
        }

        let finalImageUrl = image_url || null;

        // Upload image if a file was selected
        if (req.file) {
            uploadedImage = await uploadToCloudinary(req.file);
            finalImageUrl = uploadedImage.secure_url;
        }

        const result = await pool.query(
            `INSERT INTO foods
            (name, description, price, image_url, category_id, is_available)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                name.trim(),
                description || null,
                Number(price),
                finalImageUrl,
                Number(category_id),
                is_available === undefined
                    ? true
                    : is_available === "true" || is_available === true,
            ]
        );

        res.status(201).json({
            success: true,
            message: "Food item added successfully",
            food: result.rows[0],
        });
    } catch (error) {
        // Clean up uploaded image if database insertion fails
        if (uploadedImage?.public_id) {
            await cloudinary.uploader.destroy(uploadedImage.public_id);
        }

        console.error("Add food error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add food item",
        });
    }
};

// UPDATE food item
export const updateFood = async (req, res) => {
    let uploadedImage = null;

    try {
        const { id } = req.params;

        const existingResult = await pool.query(
            `SELECT * FROM foods WHERE id = $1`,
            [id]
        );

        if (existingResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found",
            });
        }

        const existingFood = existingResult.rows[0];

        const {
            name,
            description,
            price,
            image_url,
            category_id,
            is_available,
        } = req.body;

        let finalImageUrl = image_url || existingFood.image_url;

        // Upload replacement image if provided
        if (req.file) {
            uploadedImage = await uploadToCloudinary(req.file);
            finalImageUrl = uploadedImage.secure_url;
        }

        const result = await pool.query(
            `UPDATE foods
            SET name = $1,
                description = $2,
                price = $3,
                image_url = $4,
                category_id = $5,
                is_available = COALESCE($6, is_available)
            WHERE id = $7
            RETURNING *`,
            [
                name ?? existingFood.name,
                description ?? existingFood.description,
                price === undefined || price === ""
                    ? existingFood.price
                    : Number(price),
                finalImageUrl,
                category_id === undefined || category_id === ""
                    ? existingFood.category_id
                    : Number(category_id),
                is_available === undefined
                    ? null
                    : is_available === "true" || is_available === true,
                id,
            ]
        );

        // Delete old image only after successful database update
        if (uploadedImage) {
            await deleteCloudinaryImage(existingFood.image_url);
        }

        res.status(200).json({
            success: true,
            message: "Food item updated successfully",
            food: result.rows[0],
        });
    } catch (error) {
        // Clean up newly uploaded image if update fails
        if (uploadedImage?.public_id) {
            await cloudinary.uploader.destroy(uploadedImage.public_id);
        }

        console.error("Update food error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update food item",
        });
    }
};

// DELETE food item
export const deleteFood = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM foods WHERE id = $1 RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found",
            });
        }

        // Delete associated Cloudinary image
        await deleteCloudinaryImage(result.rows[0].image_url);

        res.status(200).json({
            success: true,
            message: "Food item deleted successfully",
        });
    } catch (error) {
        console.error("Delete food error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete food item",
        });
    }
};

// UPDATE food availability
export const updateFoodAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_available } = req.body;

        if (typeof is_available !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "is_available must be true or false",
            });
        }

        const result = await pool.query(
            `UPDATE foods
             SET is_available = $1
             WHERE id = $2
             RETURNING *`,
            [is_available, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Food availability updated successfully",
            food: result.rows[0],
        });
    } catch (error) {
        console.error("Update food availability error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update food availability",
        });
    }
};
