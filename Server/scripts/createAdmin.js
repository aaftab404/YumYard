import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";

dotenv.config();

const createAdmin = async () => {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Missing admin credentials in .env file.");
        }

        if (password.length < 8) {
            throw new Error("Password must be at least 8 characters.");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash, role)
             VALUES ($1, $2, $3, 'admin')
             ON CONFLICT (email)
             DO UPDATE SET
                password_hash = EXCLUDED.password_hash,
                role = 'admin'
             RETURNING id, name, email, role`,
            [name.trim(), email, hashedPassword]
        );

        console.log("Admin account ready!");
        console.log(result.rows[0]);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

createAdmin();