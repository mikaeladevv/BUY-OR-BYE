
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authenticateToken = require("../middleware/authMiddleware");

// ==========================================
// PROTECT ALL BUDGET ROUTES
// ==========================================

router.use(authenticateToken);

// ==========================================
// GET: RETRIEVE CURRENT MONTHLY BUDGET
// ==========================================

function getMonthlyBudget(req, res) {
    const user_id = req.user.user_id;

    // Prevent access to another user's budget
    if (
        req.params.user_id !== undefined &&
        Number(req.params.user_id) !== user_id
    ) {
        return res.status(403).json({
            success: false,
            message: "You cannot access another user's budget."
        });
    }

    const sql = `
        SELECT *
        FROM budgets
        WHERE user_id = ?
        AND budget_month = MONTH(CURDATE())
        AND budget_year = YEAR(CURDATE())
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            console.error("Budget retrieval error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to retrieve budget."
            });
        }

        res.json({
            success: true,
            budget: results.length > 0
                ? results[0]
                : null
        });
    });
}

// New authenticated endpoint
router.get("/", getMonthlyBudget);

// Protected legacy endpoint
router.get("/:user_id", getMonthlyBudget);

// ==========================================
// POST: CREATE OR UPDATE MONTHLY BUDGET
// ==========================================

router.post("/", (req, res) => {
    const user_id = req.user.user_id;
    const { monthly_budget } = req.body || {};

    // Validate monthly budget
    if (
        monthly_budget === undefined ||
        monthly_budget === null ||
        !["number", "string"].includes(
            typeof monthly_budget
        ) ||
        String(monthly_budget).trim() === ""
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide your monthly budget."
        });
    }

    const budgetAmount = Number(monthly_budget);

    if (
        !Number.isFinite(budgetAmount) ||
        budgetAmount < 0 ||
        budgetAmount > 99999999.99
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid budget amount."
        });
    }

    // Normalize amount to two decimal places
    const normalizedBudget = Number(
        budgetAmount.toFixed(2)
    );

    const sql = `
        INSERT INTO budgets (
            user_id,
            monthly_budget,
            budget_month,
            budget_year
        )
        VALUES (?, ?, MONTH(CURDATE()), YEAR(CURDATE()))
        ON DUPLICATE KEY UPDATE
            monthly_budget = ?
    `;

    db.query(
        sql,
        [
            user_id,
            normalizedBudget,
            normalizedBudget
        ],
        (err, result) => {
            if (err) {
                console.error("Budget saving error:", err);

                return res.status(500).json({
                    success: false,
                    message: "Unable to save monthly budget."
                });
            }

            res.json({
                success: true,
                message: "Monthly budget saved successfully!",
                monthly_budget: normalizedBudget
            });
        }
    );
});

module.exports = router;
