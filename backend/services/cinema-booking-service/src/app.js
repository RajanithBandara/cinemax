const express = require("express");
const cors = require("cors");

// Import routes
const showRoutes = require("./routes/showRoutes");
const seatRoutes = require("./routes/seatRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const simpleBookingRoutes = require("./routes/simpleBookingRoutes");

const app = express();
const port = process.env.PORT || 4005;
const frontend = process.env.FRONTEND_URL || "http://localhost:4000";

// Middleware
app.use(cors({
  origin: [frontend],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check route (මේක තමයි කලින් වැරදිලා තිබුණේ)
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Cinema Booking Service is running",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/shows", showRoutes);
app.use("/api/seats", seatRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/simple-bookings", simpleBookingRoutes);

// 404 handlernp
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

module.exports = app