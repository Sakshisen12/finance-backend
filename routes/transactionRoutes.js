const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const { checkRole } = require("../middleware/auth");

// --- Transaction Management ---

// Record a new transaction (Admin only for security)
router.post("/", checkRole(["admin"]), async (req, res) => {
  try {
    const { amount, type, category } = req.body;

    // Strict validation to keep ledger data clean
    if (!amount || !type || !category) {
      return res.status(400).json({ status: "error", message: "Missing required fields: amount, type, or category" });
    }

    if (typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ status: "error", message: "Amount must be a positive number" });
    }

    if (typeof category !== "string" || category.trim() === "") {
      return res.status(400).json({ status: "error", message: "Category must be a valid non-empty string" });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ status: "error", message: "Type must be 'income' or 'expense'" });
    }

    const transaction = new Transaction({
      ...req.body,
      createdBy: req.user.id,
    });
    await transaction.save();

    res.status(201).json({ status: "success", data: transaction });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Fetch transactions with optional category/type filters
router.get("/", checkRole(["admin", "analyst"]), async (req, res) => {
  try {
    const { type, category } = req.query;
    let filter = { createdBy: req.user.id };

    if (type) filter.type = type;
    if (category) filter.category = category;

    const transactions = await Transaction.find(filter).sort({ date: -1 });

    res.json({ status: "success", results: transactions.length, data: transactions });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Update an existing entry (Owner only)
router.put("/:id", checkRole(["admin"]), async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ status: "error", message: "Transaction not found or access denied" });
    }

    res.json({ status: "success", data: transaction });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Remove an entry from the ledger (Owner only)
router.delete("/:id", checkRole(["admin"]), async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({ status: "error", message: "Hard removal failed: Entry not found or unauthorized" });
    }

    res.json({ status: "success", message: "Ledger entry removed" });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Aggregate data for category-wise health check
router.get("/analytics", checkRole(["admin", "analyst"]), async (req, res) => {
  try {
    const report = await Transaction.aggregate([
      { $match: { createdBy: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          entries: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({ status: "success", report });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Failed to generate analytics report" });
  }
});

module.exports = router;