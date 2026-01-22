const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");

dotenv.config();

const { connectDB } = require("./config/database");
const hallRoutes = require("./routes/hall.routes");
const hallCommunicateRoutes = require("./routes/hall.communicate");

const app = express();
const port = process.env.PORT || 4003;

// Connect DB once on startup (skip in tests)
if (process.env.NODE_ENV !== "test" && process.env.DISABLE_DB !== "true") {
  connectDB();
}

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "hall-management-service" });
});

// Routes
app.use("/api/halls", hallRoutes);
app.use("/api/communicate", hallCommunicateRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Hall Management Service is running",
    port: port
  });
});

// 404
app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    message: err.message || "Internal Server Error",
    details: err.details || undefined
  });
});

module.exports = app;
