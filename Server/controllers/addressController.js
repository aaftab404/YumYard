import pool from "../config/db.js";

// Get the logged-in customer's saved delivery address
export const getSavedAddress = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          first_name AS "firstName",
          last_name AS "lastName",
          email,
          phone,
          street,
          city,
          state,
          zip_code AS "zipCode",
          country
       FROM user_addresses
       WHERE user_id = $1
       LIMIT 1`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      address: result.rows[0] || null,
    });
  } catch (error) {
    console.error("Get saved address error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch saved delivery address.",
    });
  }
};
