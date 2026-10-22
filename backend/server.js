const path = require("path");
const fs = require("fs");
let currentDir = __dirname;
let envPath = null;
while (currentDir) {
  const checkPath = path.join(currentDir, ".env");
  if (fs.existsSync(checkPath)) {
    envPath = checkPath;
    break;
  }
  const parentDir = path.dirname(currentDir);
  if (parentDir === currentDir) break;
  currentDir = parentDir;
}
if (envPath) {
  require("dotenv").config({ path: envPath });
} else {
  require("dotenv").config();
}

const express = require("express");
const cors = require("cors");

console.log("🛠️ ENV CHECK: SUPABASE_URL is", process.env.SUPABASE_URL ? "Loaded ✅" : "Missing ❌");
console.log("🛠️ ENV CHECK: SUPABASE_KEY is", process.env.SUPABASE_KEY ? "Loaded ✅" : "Missing ❌");

const app = express(); // ✅ CREATE APP FIRST

// ✅ CORS (ALLOW FRONTEND)
app.use(cors({
  origin: function(origin, callback) {
    // Allow any origin for production and local development
    callback(null, true);
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 200
}));

// ✅ BODY PARSER
app.use(express.json({ limit: "50mb" }));

// ✅ ROUTES
const testRoutes = require("./src/routes/testRoutes");
app.use("/api", testRoutes);

const agentRoutes = require("./src/routes/agentRoutes");
app.use("/api", agentRoutes);

const quizRoutes = require("./src/routes/quizRoutes");
app.use("/api", quizRoutes);

const mentorRoutes = require("./src/routes/mentorRoutes");
app.use("/api/mentor", mentorRoutes);

const flashcardRoutes = require("./src/routes/flashcardRoutes");
app.use("/api", flashcardRoutes);

const translationRoutes = require("./src/routes/translationRoutes");
app.use("/api", translationRoutes);
const userRoutes = require("./src/routes/userRoutes");
app.use("/api/users", userRoutes);

const paymentRoutes = require("./src/routes/paymentRoutes");
app.use("/api/payments", paymentRoutes);

// ✅ SERVE FRONTEND (For Docker / Production)
const buildPath = path.join(__dirname, "../frontend/build");
if (fs.existsSync(buildPath)) {
  console.log("✅ Serving frontend from", buildPath);
  app.use(express.static(buildPath));
  app.use((req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(buildPath, "index.html"));
    } else {
      res.status(404).json({ error: "API route not found" });
    }
  });
} else {
  // ✅ ROOT TEST FALLBACK
  app.get("/", (req, res) => {
    res.status(200).send("Backend is running (Frontend build not found) 🚀");
  });
}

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