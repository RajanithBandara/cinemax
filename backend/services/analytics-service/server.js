require('dotenv').config();
const express = require('express');
const cors = require('cors');
const analyticsRoutes = require('./src/routes/analyticsRoute');

const app = express();
const PORT = process.env.PORT || 4008;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4000';

// Middleware
app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Analytics Service',
        timestamp: new Date().toISOString()
    });
});

// Analytics routes
app.use('/api/analytics', analyticsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║         Analytics Service                             ║
║  Server running on port ${PORT}                          ║
║  Environment: ${process.env.NODE_ENV || 'development'}                         ║
║                                                       ║
║  API Endpoints:                                       ║
║  ─────────────────────────────────────────────────    ║
║  📊 Dashboard:                                        ║
║     GET /api/analytics/dashboard?days=7              ║
║                                                       ║
║  🎬 Top Movies:                                       ║
║     GET /api/analytics/movies/top?days=7             ║
║                                                       ║
║  🎭 Top Genres:                                       ║
║     GET /api/analytics/genres/top?days=7             ║
║                                                       ║
║  💺 Top Seats:                                        ║
║     GET /api/analytics/seats/top?days=7              ║
║                                                       ║
║  📈 Bookings Trend:                                   ║
║     GET /api/analytics/bookings/trend?days=30        ║
║                                                       ║
║  🏛️  Hall Occupancy:                                  ║
║     GET /api/analytics/halls/occupancy               ║
║                                                       ║
║  🔢 Counts:                                           ║
║     GET /api/analytics/count/movies                  ║
║     GET /api/analytics/count/users                   ║
║     GET /api/analytics/count/bookings                ║
║                                                       ║
║  💰 Revenue:                                          ║
║     GET /api/analytics/revenue/total                 ║
║                                                       ║
║  Health: http://localhost:${PORT}/health                ║
╚═══════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
