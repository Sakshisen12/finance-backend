const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const { checkRole } = require("../middleware/auth");

// Snapshot of the user's financial health
router.get("/", checkRole(["admin", "analyst"]), async (req, res) => {
  try {
    const transactions = await Transaction.find({ createdBy: req.user.id });

    let incomeTotal = 0;
    let expenseTotal = 0;

    transactions.forEach((t) => {
      if (t.type === "income") incomeTotal += t.amount;
      else expenseTotal += t.amount;
    });

    res.json({
      status: "success",
      summary: {
        totalIncome: incomeTotal,
        totalExpense: expenseTotal,
        netBalance: incomeTotal - expenseTotal,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Failed to generate ledger snapshot" });
  }
});

module.exports = router;