const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { checkRole } = require("../middleware/auth");

// --- User Accounts ---

// Onboard a new user into the system
router.post("/", async (req, res) => {
  try {
    const { name, email } = req.body;

    // Simple gatekeeping for clean data
    if (!name || !email) {
      return res.status(400).json({ status: "error", message: "Name and email are mandatory for onboarding" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ status: "error", message: "This email is already associated with an account" });
    }

    const user = new User(req.body);
    await user.save();
    res.status(201).json({ status: "success", data: user });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Onboarding failed" });
  }
});

// Admin-only: Directory of all registered entities
router.get("/", checkRole(["admin"]), async (req, res) => {
  try {
    const users = await User.find();
    res.json({ status: "success", count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Failed to retrieve user directory" });
  }
});

module.exports = router;