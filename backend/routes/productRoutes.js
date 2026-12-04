
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Retrieve all products
router.get("/", (req, res) => {
    const sql = "SELECT * FROM products ORDER BY created_at DESC";

    db.query(sql, (err, results) => {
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
    const {
        user_id,
        product_name,
        category,
        price,
        product_url,
        description
    } = req.body;

    if (!user_id || !product_name || price === undefined || price === null) {
        return res.status(400).json({
            success: false,
            message: "User ID, product name, and price are required"
        });
    }

    const sql = `
        INSERT INTO products
        (user_id, product_name, category, price, product_url, description)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            user_id,
            product_name,
            category || null,
            price,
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

    const {
        user_id,
        purchase_status,
        purchased_price
    } = req.body;

    const validStatuses = [
        "considering",
        "purchased",
        "skipped"
    ];

    // Validate product ID and user ID
    if (
        !Number.isInteger(Number(product_id)) ||
        Number(product_id) <= 0 ||
        !Number.isInteger(Number(user_id)) ||
        Number(user_id) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid product ID or user ID."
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
                console.error("Error updating purchase decision:", err);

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
                purchase_status: purchase_status,
                purchased_price: actualPrice
            });
        }
    );
});

module.exports = router;
