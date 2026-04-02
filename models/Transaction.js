const mongoose = require("mongoose");

// Transaction Schema - Tracks every inflow and outflow for a user
const transactionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  type: {
    type: String,
    enum: ["income", "expense"],
    required: true
  },
  category: { type: String, required: true },
  date: { type: Date, default: Date.now },
  notes: { type: String },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

// Using 'Transaction' instead of 'Record' for domain specificity
module.exports = mongoose.model("Transaction", transactionSchema);