import pool from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Email transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Register a new customer
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role`,
            [name.trim(), normalizedEmail, hashedPassword, "customer"]
        );

        const user = result.rows[0];
        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user,
        });
    } catch (error) {
        console.error("Registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed",
        });
    }
};

// Login an existing customer
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
};

// Forgot password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            "SELECT id, name, email FROM users WHERE email = $1",
            [normalizedEmail]
        );

        // Always return the same message to prevent email enumeration.
        const responseMessage =
            "If an account exists with this email, a reset link has been sent.";

        if (result.rows.length === 0) {
            return res.status(200).json({
                success: true,
                message: responseMessage,
            });
        }

        const user = result.rows[0];

        // Generate a secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Store only the hashed token
        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Token expires in 15 minutes
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        await pool.query(
            `INSERT INTO password_reset_tokens
                (user_id, token_hash, expires_at)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id)
             DO UPDATE SET
                token_hash = EXCLUDED.token_hash,
                expires_at = EXCLUDED.expires_at,
                created_at = CURRENT_TIMESTAMP`,
            [user.id, tokenHash, expiresAt]
        );

        const resetLink =
            `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "YumYard - Password Reset",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px; color: #333;">
                    <h2 style="color: #ea580c;">YumYard Password Reset</h2>

                    <p>Hello ${user.name},</p>

                    <p>We received a request to reset your YumYard account password.</p>

                    <p>
                        <a href="${resetLink}"
                           style="display: inline-block; padding: 12px 22px; background: #ea580c; color: white; text-decoration: none; border-radius: 6px;">
                            Reset Password
                        </a>
                    </p>

                    <p>This link expires in 15 minutes.</p>

                    <p>If you did not request this, you can safely ignore this email.</p>

                    <p>Thank you,<br/>YumYard Team</p>
                </div>
            `,
        });

        return res.status(200).json({
            success: true,
            message: responseMessage,
        });
    } catch (error) {
        console.error("Forgot password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request. Please try again.",
        });
    }
};

// Reset password
export const resetPassword = async (req, res) => {
    const client = await pool.connect();

    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters",
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const result = await client.query(
            `SELECT user_id
             FROM password_reset_tokens
             WHERE token_hash = $1
               AND expires_at > CURRENT_TIMESTAMP
             FOR UPDATE`,
            [tokenHash]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired password reset link",
            });
        }

        const userId = result.rows[0].user_id;
        const hashedPassword = await bcrypt.hash(password, 10);

        await client.query("BEGIN");

        await client.query(
            "UPDATE users SET password_hash = $1 WHERE id = $2",
            [hashedPassword, userId]
        );

        await client.query(
            "DELETE FROM password_reset_tokens WHERE user_id = $1",
            [userId]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please login with your new password.",
        });
    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Reset password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Password reset failed",
        });
    } finally {
        client.release();
    }
};