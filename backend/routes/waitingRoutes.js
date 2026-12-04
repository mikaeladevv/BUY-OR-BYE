
const express = require("express");
const router = express.Router();
const db = require("../config/db");

const query = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });

// GET: Retrieve user's waiting periods
router.get("/:user_id", async (req, res) => {
    try {
        const results = await query(`
            SELECT w.*, p.product_name, p.category,
                   p.purchase_status,
                   GREATEST(
                       TIMESTAMPDIFF(
                           SECOND, NOW(), w.ends_at
                       ), 0
                   ) AS remaining_seconds
            FROM waiting_periods w
            INNER JOIN products p
                ON w.product_id = p.product_id
            WHERE p.user_id = ?
            ORDER BY w.waiting_id DESC
        `, [req.params.user_id]);

        res.json({
            success: true,
            waiting_periods: results
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve waiting periods."
        });
    }
});

// POST: Start a waiting period
router.post("/", async (req, res) => {
    const {
        user_id,
        product_id,
        duration_hours
    } = req.body;

    const duration = Number(duration_hours);

    if (
        !Number.isInteger(Number(user_id)) ||
        Number(user_id) <= 0 ||
        !Number.isInteger(Number(product_id)) ||
        Number(product_id) <= 0 ||
        ![24, 72, 168].includes(duration)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid waiting period details."
        });
    }

    try {
        const products = await query(`
            SELECT *
            FROM products
            WHERE product_id = ?
            AND user_id = ?
            AND purchase_status = 'considering'
        `, [product_id, user_id]);

        if (!products.length) {
            return res.status(404).json({
                success: false,
                message: "Pending product not found."
            });
        }

        const existing = await query(`
            SELECT waiting_id
            FROM waiting_periods
            WHERE product_id = ?
            AND status = 'active'
        `, [product_id]);

        if (existing.length) {
            return res.status(409).json({
                success: false,
                message: "This product already has an active waiting period."
            });
        }

        const result = await query(`
            INSERT INTO waiting_periods
            (
                product_id,
                duration_hours,
                original_price,
                ends_at
            )
            VALUES (
                ?, ?, ?,
                DATE_ADD(NOW(), INTERVAL ? HOUR)
            )
        `, [
            product_id,
            duration,
            products[0].price,
            duration
        ]);

        res.status(201).json({
            success: true,
            message: "Waiting period started!",
            waiting_id: result.insertId
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Unable to start waiting period."
        });
    }
});

// PATCH: Complete waiting period and record reflection
router.patch("/:waiting_id/complete", async (req, res) => {
    const { waiting_id } = req.params;

    const {
        user_id,
        outcome,
        reflection,
        purchased_price
    } = req.body;

    if (
        !["purchased", "skipped", "considering"]
            .includes(outcome)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid reflection outcome."
        });
    }

    let actualPrice = null;

    if (outcome === "purchased") {
        actualPrice = Number(purchased_price);

        if (
            purchased_price == null ||
            String(purchased_price).trim() === "" ||
            !Number.isFinite(actualPrice) ||
            actualPrice < 0 ||
            actualPrice > 99999999.99
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid purchase price."
            });
        }
    }

    try {
        // Update waiting period and product together
        const result = await query(`
            UPDATE waiting_periods w
            INNER JOIN products p
                ON w.product_id = p.product_id
            SET
                w.status = 'completed',
                w.outcome = ?,
                w.reflection = ?,
                w.completed_at = NOW(),
                p.decision_date = CASE
                    WHEN ? = 'considering' THEN NULL
                    WHEN p.purchase_status = ?
                        AND p.decision_date IS NOT NULL
                        THEN p.decision_date
                    ELSE NOW()
                END,
                p.purchase_status = ?,
                p.purchased_price = ?
            WHERE w.waiting_id = ?
            AND p.user_id = ?
            AND w.status = 'active'
            AND w.ends_at <= NOW()
            AND p.purchase_status = 'considering'
        `, [
            outcome,
            reflection || null,
            outcome,
            outcome,
            outcome,
            actualPrice,
            waiting_id,
            user_id
        ]);

        if (!result.affectedRows) {
            return res.status(400).json({
                success: false,
                message: "Waiting period is unavailable, unfinished, or the product decision has changed."
            });
        }

        res.json({
            success: true,
            message: "Reflection saved successfully!"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Unable to save reflection."
        });
    }
});

// PATCH: Cancel waiting period
router.patch("/:waiting_id/cancel", async (req, res) => {
    try {
        const result = await query(`
            UPDATE waiting_periods w
            INNER JOIN products p
                ON w.product_id = p.product_id
            SET w.status = 'cancelled'
            WHERE w.waiting_id = ?
            AND p.user_id = ?
            AND w.status = 'active'
        `, [
            req.params.waiting_id,
            req.body.user_id
        ]);

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Active waiting period not found."
            });
        }

        res.json({
            success: true,
            message: "Waiting period cancelled."
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Unable to cancel waiting period."
        });
    }
});

module.exports = router;
