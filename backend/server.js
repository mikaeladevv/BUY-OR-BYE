const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

// Validate JWT secret
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from environment variables");
}

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const productRoutes = require("./routes/productRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const waitingRoutes = require("./routes/waitingRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        if (origin.endsWith(".vercel.app")) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    }
}));

app.use(express.json());

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/waiting", waitingRoutes);
app.use("/api/auth", authRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to BUY OR BYE API!",
        status: "Server is running"
    });
});

// Test MySQL connection
app.get("/api/test-db", (req, res) => {
    db.query("SELECT 1 AS result", (err, results) => {
        if (err) {
            console.error("Database error:", err);

            return res.status(500).json({
                success: false,
                message: "Database connection failed"
            });
        }

        res.json({
            success: true,
            message: "BUY OR BYE database connected successfully!",
            result: results[0].result
        });
    });
});

// Start server locally (Vercel imports the Express app as a serverless handler)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`BUY OR BYE server running on port ${PORT}`);
    });
}

module.exports = app;
