
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authenticateToken = require("../middleware/authMiddleware");

// Protect all product routes
router.use(authenticateToken);

// GET: Retrieve products belonging to the logged-in user
router.get("/", (req, res) => {
    const user_id = req.user.user_id;

    const sql = `
        SELECT * FROM products
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            console.error("Error retrieving products:", err);

            return res.status(500).json({
                success: false,
                message: "Failed to retrieve products"
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// POST: Add a new product
router.post("/", (req, res) => {
    const user_id = req.user.user_id;

    const {
        product_name,
        category,
        price,
        product_url,
        description
    } = req.body;

    if (
        typeof product_name !== "string" ||
        !product_name.trim() ||
        price === undefined ||
        price === null ||
        String(price).trim() === ""
    ) {
        return res.status(400).json({
            success: false,
            message: "Product name and price are required."
        });
    }

    const productPrice = Number(price);

    if (
        !Number.isFinite(productPrice) ||
        productPrice < 0.01 ||
        productPrice > 99999999.99
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid product price."
        });
    }

    const sql = `
        INSERT INTO products
        (user_id, product_name, category, price,
        product_url, description)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            user_id,
            product_name.trim(),
            category || null,
            productPrice,
            product_url || null,
            description || null
        ],
        (err, result) => {
            if (err) {
                console.error("Error adding product:", err);

                return res.status(500).json({
                    success: false,
                    message: "Failed to add product"
                });
            }

            res.status(201).json({
                success: true,
                message: "Product added successfully!",
                product_id: result.insertId
            });
        }
    );
});

// PATCH: Update purchase decision
router.patch("/:product_id/decision", (req, res) => {
    const { product_id } = req.params;

    const user_id = req.user.user_id;

    const {
        purchase_status,
        purchased_price
    } = req.body;

    const validStatuses = [
        "considering",
        "purchased",
        "skipped"
    ];

    // Validate product ID
    if (
        !Number.isSafeInteger(Number(product_id)) ||
        Number(product_id) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid product ID."
        });
    }

    // Validate purchase status
    if (!validStatuses.includes(purchase_status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid purchase status."
        });
    }

    let actualPrice = null;

    // Validate actual purchase price
    if (purchase_status === "purchased") {
        if (
            purchased_price === undefined ||
            purchased_price === null ||
            String(purchased_price).trim() === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter the actual purchase price."
            });
        }

        actualPrice = Number(purchased_price);

        if (
            !Number.isFinite(actualPrice) ||
            actualPrice < 0 ||
            actualPrice > 99999999.99
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid purchase price."
            });
        }
    }

    // Only update products owned by the logged-in user
    const sql = `
        UPDATE products
        SET
            decision_date = CASE
                WHEN ? = 'considering' THEN NULL
                WHEN purchase_status = ?
                    AND decision_date IS NOT NULL
                    THEN decision_date
                ELSE NOW()
            END,
            purchase_status = ?,
            purchased_price = ?
        WHERE product_id = ?
        AND user_id = ?
    `;

    db.query(
        sql,
        [
            purchase_status,
            purchase_status,
            purchase_status,
            actualPrice,
            product_id,
            user_id
        ],
        (err, result) => {
            if (err) {
                console.error(
                    "Error updating purchase decision:",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Failed to update purchase decision."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            res.json({
                success: true,
                message: "Purchase decision updated successfully!",
                product_id: Number(product_id),
                purchase_status,
                purchased_price: actualPrice
            });
        }
    );
});

module.exports = router;
