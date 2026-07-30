require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express(); // ✅ CREATE APP FIRST

// ✅ CORS (ALLOW FRONTEND)
app.use(cors({
<<<<<<< HEAD
  origin: function(origin, callback) {
    if (!origin || origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
=======
  origin: ["http://localhost:3001", "http://127.0.0.1:3001", "http://localhost:3000", "http://127.0.0.1:3000"], // Allow explicit frontend origins
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 200
}));

// ✅ BODY PARSER
<<<<<<< HEAD
app.use(express.json({ limit: "50mb" }));
=======
app.use(express.json());
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

// ✅ ROUTES
const testRoutes = require("./src/routes/testRoutes");
app.use("/api", testRoutes);

const agentRoutes = require("./src/routes/agentRoutes");
app.use("/api", agentRoutes);

const quizRoutes = require("./src/routes/quizRoutes");
app.use("/api", quizRoutes);

const mentorRoutes = require("./src/routes/mentorRoutes");
app.use("/api/mentor", mentorRoutes);

<<<<<<< HEAD
const flashcardRoutes = require("./src/routes/flashcardRoutes");
app.use("/api", flashcardRoutes);

const translationRoutes = require("./src/routes/translationRoutes");
app.use("/api", translationRoutes);

=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
const userRoutes = require("./src/routes/userRoutes");
app.use("/api/users", userRoutes);

const paymentRoutes = require("./src/routes/paymentRoutes");
app.use("/api/payments", paymentRoutes);

// ✅ ROOT TEST
app.get("/", (req, res) => {
  res.status(200).send("Backend is running 🚀");
});

// ✅ START SERVER
const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀 Backend Server Started`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🌐 Accessible on network: http://0.0.0.0:${PORT}\n`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\n❌ ERROR: Port ${PORT} is already in use.`);
    console.error(`💡 Try killing the existing process or changing the PORT in your .env file.\n`);
  } else {
    console.error("\n❌ Server failed to start:", err);
  }
  process.exit(1);
});