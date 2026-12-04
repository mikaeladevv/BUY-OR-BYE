
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const assessmentRoutes = require("./routes/assessmentRoutes");
const productRoutes = require("./routes/productRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const waitingRoutes = require("./routes/waitingRoutes");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/waiting", waitingRoutes);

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

app.listen(PORT, () => {
    console.log(`BUY OR BYE server running on port ${PORT}`);
});
