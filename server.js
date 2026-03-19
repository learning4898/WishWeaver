require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const { startScheduler } = require("./jobs/scheduler");
const cronRoutes = require("./routes/cronRoutes");

const app = express();

// Security + parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*",
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ ok: true, service: "autowish-backend" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/cron", cronRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  if (process.env.NODE_ENV !== "production") {
    // Helpful in dev; avoid leaking details in prod.
    console.error(err);
  }
  res.status(status).json({ message });
});

async function bootstrap() {
  await connectDB();

  // Start cron scheduler after DB is connected
  if (process.env.NODE_ENV !== "production") {
    startScheduler();
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`AutoWish backend running on port ${port}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

