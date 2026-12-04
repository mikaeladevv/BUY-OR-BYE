
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authenticateToken = require("../middleware/authMiddleware");

// ==========================================
// PROTECT ALL WAITING PERIOD ROUTES
// ==========================================

router.use(authenticateToken);

const query = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });

// ==========================================
// GET: RETRIEVE USER'S WAITING PERIODS
// ==========================================

async function getWaitingPeriods(req, res) {
    const user_id = req.user.user_id;

    // Prevent access to another user's records
    if (
        req.params.user_id !== undefined &&
        Number(req.params.user_id) !== user_id
    ) {
        return res.status(403).json({
            success: false,
            message: "You cannot access another user's waiting periods."
        });
    }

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
        `, [user_id]);

        res.json({
            success: true,
            waiting_periods: results
        });

    } catch (err) {
        console.error("Waiting period retrieval error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve waiting periods."
        });
    }
}

// New authenticated endpoint
router.get("/", getWaitingPeriods);

// Protected legacy endpoint
router.get("/:user_id", getWaitingPeriods);

// ==========================================
// POST: START A WAITING PERIOD
// ==========================================

router.post("/", async (req, res) => {
    const user_id = req.user.user_id;

    const {
        product_id,
        duration_hours
    } = req.body || {};

    const productId = Number(product_id);
    const duration = Number(duration_hours);

    // Validate product ID and waiting duration
    if (
        !["number", "string"].includes(
            typeof product_id
        ) ||
        !Number.isSafeInteger(productId) ||
        productId <= 0 ||
        !["number", "string"].includes(
            typeof duration_hours
        ) ||
        ![24, 72, 168].includes(duration)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid waiting period details."
        });
    }

    try {
        // Verify product ownership and status
        const products = await query(`
            SELECT *
            FROM products
            WHERE product_id = ?
            AND user_id = ?
            AND purchase_status = 'considering'
        `, [productId, user_id]);

        if (!products.length) {
            return res.status(404).json({
                success: false,
                message: "Pending product not found."
            });
        }

        // Check for an existing active waiting period
        const existing = await query(`
            SELECT w.waiting_id
            FROM waiting_periods w
            INNER JOIN products p
                ON w.product_id = p.product_id
            WHERE w.product_id = ?
            AND p.user_id = ?
            AND w.status = 'active'
        `, [productId, user_id]);

        if (existing.length) {
            return res.status(409).json({
                success: false,
                message: "This product already has an active waiting period."
            });
        }

        // Verify ownership again during insertion
        const result = await query(`
            INSERT INTO waiting_periods
            (
                product_id,
                duration_hours,
                original_price,
                ends_at
            )
            SELECT
                p.product_id,
                ?,
                p.price,
                DATE_ADD(NOW(), INTERVAL ? HOUR)
            FROM products p
            WHERE p.product_id = ?
            AND p.user_id = ?
            AND p.purchase_status = 'considering'
            AND NOT EXISTS (
                SELECT 1
                FROM waiting_periods w
                WHERE w.product_id = p.product_id
                AND w.status = 'active'
            )
        `, [
            duration,
            duration,
            productId,
            user_id
        ]);

        if (!result.affectedRows) {
            return res.status(409).json({
                success: false,
                message: "The product is unavailable or already has an active waiting period."
            });
        }

        res.status(201).json({
            success: true,
            message: "Waiting period started!",
            waiting_id: result.insertId
        });

    } catch (err) {
        console.error("Waiting period creation error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to start waiting period."
        });
    }
});

// ==========================================
// PATCH: COMPLETE WAITING PERIOD
// AND RECORD REFLECTION
// ==========================================

router.patch("/:waiting_id/complete", async (req, res) => {
    const user_id = req.user.user_id;
    const waitingId = Number(req.params.waiting_id);

    const {
        outcome,
        reflection,
        purchased_price
    } = req.body || {};

    // Validate waiting period ID
    if (
        !Number.isSafeInteger(waitingId) ||
        waitingId <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid waiting period ID."
        });
    }

    // Validate reflection outcome
    if (
        !["purchased", "skipped", "considering"]
            .includes(outcome)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid reflection outcome."
        });
    }

    // Validate optional reflection
    if (
        reflection !== undefined &&
        reflection !== null &&
        typeof reflection !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid reflection."
        });
    }

    const reflectionText =
        typeof reflection === "string"
            ? reflection.trim() || null
            : null;

    let actualPrice = null;

    // Validate actual purchase price
    if (outcome === "purchased") {
        actualPrice = Number(purchased_price);

        if (
            purchased_price == null ||
            !["number", "string"].includes(
                typeof purchased_price
            ) ||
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

        actualPrice = Number(actualPrice.toFixed(2));
    }

    try {
        // Update waiting period and product together
        // Only the authenticated owner can complete it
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
            reflectionText,
            outcome,
            outcome,
            outcome,
            actualPrice,
            waitingId,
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
        console.error("Reflection saving error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to save reflection."
        });
    }
});

// ==========================================
// PATCH: CANCEL WAITING PERIOD
// ==========================================

router.patch("/:waiting_id/cancel", async (req, res) => {
    const user_id = req.user.user_id;
    const waitingId = Number(req.params.waiting_id);

    // Validate waiting period ID
    if (
        !Number.isSafeInteger(waitingId) ||
        waitingId <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid waiting period ID."
        });
    }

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
            waitingId,
            user_id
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
        console.error("Waiting period cancellation error:", err);

        res.status(500).json({
            success: false,
            message: "Unable to cancel waiting period."
        });
    }
});

module.exports = router;
