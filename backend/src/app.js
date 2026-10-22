const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");

const app = express();

// ✅ CORS FIRST
app.use(cors());

// ✅ JSON parser
app.use(express.json());

// ✅ Routes
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.send("Backend is running");
});

module.exports = app;