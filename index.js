require("dotenv").config();
const express = require("express");
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json());
const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const ledgerRoutes = require("./routes/ledgerRoutes");
const { authenticate } = require("./middleware/auth");

app.use(authenticate);

app.use("/users", userRoutes);
app.use("/ledger", transactionRoutes); // Main transaction ledger
app.use("/health", ledgerRoutes); // Overview of financial health
connectDB();
app.get("/", (req, res) => {
  res.send("Backend is running ");
});
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
app.use((err, req, res, next) => {
  res.status(500).json({
    message: "Something went wrong",
    error: err.message,
  });
});