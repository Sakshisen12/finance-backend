const mongoose = require("mongoose");
// Database Connection - Connects to local MongoDB instance
const connectDB = async () => {
  try {
    // Ensuring we wait for the connection before moving forward
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connection established.");
  } catch (err) {
    console.error("Critical: Could not connect to database", err);
  }
};

module.exports = connectDB;