
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const query = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });

// ==========================================
// USER REGISTRATION
// ==========================================

router.post("/register", async (req, res) => {
    const { full_name, email, password } = req.body;

    if (
        typeof full_name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Please complete all required fields."
        });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanName.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid full name."
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        !emailPattern.test(cleanEmail) ||
        cleanEmail.length > 150
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    if (
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 8 characters and no more than 72 bytes."
        });
    }

    try {
        const existingUsers = await query(
            "SELECT user_id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const result = await query(`
            INSERT INTO users
            (full_name, email, password_hash)
            VALUES (?, ?, ?)
        `, [
            cleanName,
            cleanEmail,
            passwordHash
        ]);

        res.status(201).json({
            success: true,
            message: "Account created successfully!",
            user: {
                user_id: result.insertId,
                full_name: cleanName,
                email: cleanEmail
            }
        });

    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        console.error("Registration error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to create your account."
        });
    }
});

// ==========================================
// USER LOGIN
// ==========================================

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email and password."
        });
    }

    try {
        const users = await query(`
            SELECT user_id, full_name, email, password_hash
            FROM users
            WHERE email = ?
        `, [email.trim().toLowerCase()]);

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password."
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password."
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d",
                algorithm: "HS256"
            }
        );

        res.json({
            success: true,
            message: "Welcome back! ♡",
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email
            }
        });

    } catch (err) {
        console.error("Login error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
});

// ==========================================
// GET CURRENT LOGGED-IN USER
// ==========================================

router.get("/me", authMiddleware, async (req, res) => {
    try {
        const users = await query(`
            SELECT user_id, full_name, email, created_at
            FROM users
            WHERE user_id = ?
        `, [req.user.user_id]);

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.json({
            success: true,
            user: users[0]
        });

    } catch (err) {
        console.error("User retrieval error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve user information."
        });
    }
});

module.exports = router;
