
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/farms", require("./routes/farmRoutes"));
app.use("/api/market-prices", require("./routes/marketRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));

// Home route
app.get("/", (req, res) => {
  res.send("🌱 FarmSaathi Backend is Running!");
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FarmSaathi Server running on port ${PORT}`);
});
