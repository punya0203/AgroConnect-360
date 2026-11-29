/**
 * app.js — Express app factory (no server.listen call)
 * Used by both server.js (production) and tests (jest + supertest).
 * Separating app creation from server.listen allows supertest to bind its
 * own ephemeral port without port conflicts between tests.
 */

const express   = require("express");
const cors      = require("cors");
const mongoose  = require("mongoose");

const paymentRoutes      = require("./routes/paymentRoutes");
const authRoutes         = require("./routes/authRoutes");
const profileRoutes      = require("./routes/profileRoutes");
const cropRoutes         = require("./routes/cropRoutes");
const orderRoutes        = require("./routes/orderRoutes");
const weatherRoutes      = require("./routes/weatherRoutes");
const diagnosisRoutes    = require("./routes/diagnosisRoutes");
const priceRoutes        = require("./routes/priceRoutes");
const assistantRoutes    = require("./routes/assistantRoutes");
const inputRoutes        = require("./routes/inputRoutes");
const sellerRoutes       = require("./routes/sellerRoutes");
const adminRoutes        = require("./routes/adminRoutes");
const smartFarmRoutes    = require("./routes/smartFarmRoutes");
const farmerRoutes       = require("./routes/farmerRoutes");
const disputeRoutes      = require("./routes/disputeRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");

// In production only CORS_ORIGIN is allowed; in dev Vite ports are also permitted
const DEV_ORIGINS =
  process.env.NODE_ENV !== "production"
    ? [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://localhost:5177",
        "http://localhost:5178",
        "http://localhost:5179",
      ]
    : [];
const PROD_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
  : [];
const ALLOWED_ORIGINS = [...DEV_ORIGINS, ...PROD_ORIGINS];

const app = express();

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

// express.json() must run BEFORE payment routes so req.body is available
// The webhook route handles raw body itself via express.raw() at route level
app.use(express.json());

app.use("/api/payment", paymentRoutes);

app.use("/api/auth",          authRoutes);
app.use("/api/profile",       profileRoutes);
app.use("/api/crops",         cropRoutes);
app.use("/api/orders",        orderRoutes);
app.use("/api/weather",       weatherRoutes);
app.use("/api/diagnosis",     diagnosisRoutes);
app.use("/api/prices",        priceRoutes);
app.use("/api/assistant",     assistantRoutes);
app.use("/api/inputs",        inputRoutes);
app.use("/api/seller",        sellerRoutes);
app.use("/api/admin",         adminRoutes);
app.use("/api/farmer",        smartFarmRoutes);
app.use("/api/farmer",        farmerRoutes);
app.use("/api/disputes",      disputeRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

app.get("/", (_req, res) =>
  res.json({ success: true, message: "AgroConnect 360 API is running" })
);

// Liveness: always 200 if Node.js process is alive (ECS HEALTHCHECK)
app.get("/api/health", (_req, res) =>
  res.status(200).json({
    success:  true,
    status:   "alive",
    project:  "AgroConnect 360",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);

// Readiness: 200 only when MongoDB connected, 503 otherwise (ALB target group check)
app.get("/api/ready", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  if (dbReady) {
    return res.status(200).json({ success: true,  status: "ready",     database: "connected" });
  }
  res.status(503).json({ success: false, status: "not_ready", database: "disconnected" });
});

module.exports = app;
