const express = require("express");
const cors = require("cors");

// Import routes
const showRoutes = require("./routes/showRoutes");
const seatRoutes = require("./routes/seatRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();

// Middleware
// Frontend Ports (3000, 3001, 4000) ඔක්කොටම අවසර දෙනවා
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001", "http://localhost:4000", "http://localhost:5000", "http://localhost:5001"],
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