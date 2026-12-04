
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Retrieve the user's current monthly budget
router.get("/:user_id", (req, res) => {
    const { user_id } = req.params;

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
            budget: results.length > 0 ? results[0] : null
        });
    });
});

// POST: Create or update the user's monthly budget
router.post("/", (req, res) => {
    const { user_id, monthly_budget } = req.body;

    if (
        !Number.isInteger(Number(user_id)) ||
        Number(user_id) <= 0 ||
        monthly_budget === undefined ||
        monthly_budget === null ||
        String(monthly_budget).trim() === ""
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide a user ID and monthly budget."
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
        [user_id, budgetAmount, budgetAmount],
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
                monthly_budget: budgetAmount
            });
        }
    );
});

module.exports = router;
