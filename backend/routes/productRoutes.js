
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

module.exports = router;
