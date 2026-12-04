
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Calculate the purchase assessment score
function calculateScore(data) {
    let score = 0;

    // Necessity
    if (data.necessity === "essential") score += 3;
    if (data.necessity === "useful") score += 2;

    // Existing alternatives
    if (data.existing_alternatives === "yes") score -= 2;

    // Expected usage
    if (data.expected_usage === "daily") score += 3;
    if (data.expected_usage === "weekly") score += 2;
    if (data.expected_usage === "monthly") score += 1;

    // Motivation
    if (data.motivation === "need") score += 3;
    if (data.motivation === "planned") score += 2;
    if (data.motivation === "trend") score -= 1;
    if (data.motivation === "emotional") score -= 2;

    // Budget fit
    if (data.budget_fit === "yes") score += 3;
    if (data.budget_fit === "no") score -= 3;

    return score;
}

// Generate purchase recommendation
function getRecommendation(score) {
    if (score >= 8) return "BUY IT";
    if (score >= 3) return "THINK TWICE";
    return "BYE FOR NOW";
}

// POST: Submit a purchase assessment
router.post("/", (req, res) => {
    const {
        product_id,
        necessity,
        existing_alternatives,
        expected_usage,
        motivation,
        budget_fit
    } = req.body;

    if (
        !product_id ||
        !necessity ||
        !existing_alternatives ||
        !expected_usage ||
        !motivation ||
        !budget_fit
    ) {
        return res.status(400).json({
            success: false,
            message: "Please complete all assessment questions."
        });
    }

    const validValues = {
        necessity: ["essential", "useful", "nonessential"],
        existing_alternatives: ["yes", "no"],
        expected_usage: ["daily", "weekly", "monthly", "rarely"],
        motivation: ["need", "planned", "sale", "trend", "emotional"],
        budget_fit: ["yes", "no"]
    };

    for (const field in validValues) {
        if (!validValues[field].includes(req.body[field])) {
            return res.status(400).json({
                success: false,
                message: `Invalid value for ${field}.`
            });
        }
    }

    const score = calculateScore(req.body);
    const recommendation = getRecommendation(score);

    const sql = `
        INSERT INTO assessments
        (product_id, necessity, existing_alternatives,
         expected_usage, motivation, budget_fit,
         total_score, recommendation)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            product_id,
            necessity,
            existing_alternatives,
            expected_usage,
            motivation,
            budget_fit,
            score,
            recommendation
        ],
        (err, result) => {
            if (err) {
                console.error("Assessment error:", err);

                return res.status(500).json({
                    success: false,
                    message: "Unable to save assessment."
                });
            }

            res.status(201).json({
                success: true,
                message: "Purchase assessment completed!",
                assessment_id: result.insertId,
                total_score: score,
                recommendation
            });
        }
    );
});

// GET: Retrieve assessment history for a user
router.get("/history/:user_id", (req, res) => {
    const { user_id } = req.params;

    const sql = `
        SELECT
            a.*,
            p.product_name,
            p.category,
            p.price
        FROM assessments a
        INNER JOIN products p
            ON a.product_id = p.product_id
        WHERE p.user_id = ?
        ORDER BY a.assessment_id DESC
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            console.error("Assessment history error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to retrieve assessment history."
            });
        }

        res.json({
            success: true,
            assessments: results
        });
    });
});

module.exports = router;
