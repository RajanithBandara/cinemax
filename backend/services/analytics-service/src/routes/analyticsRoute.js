const express = require('express');
const router = express.Router();
const {
    getDashboardOverview,
    getTopMoviesBooked,
    getTopGenresBooked,
    getTopSeatsBooked,
    getBookingsTrend,
    getHallOccupancy,
    getMovieCount,
    getUserCount,
    getBookingCount,
    getTotalRevenue
} = require('../controllers/analyticsController');

// Dashboard overview - combines all analytics
router.get('/dashboard', getDashboardOverview);

// Individual analytics endpoints
router.get('/movies/top', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;
        const data = await getTopMoviesBooked(days);
        res.json({ success: true, data, period: `Last ${days} days` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/genres/top', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;
        const data = await getTopGenresBooked(days);
        res.json({ success: true, data, period: `Last ${days} days` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/seats/top', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;
        const data = await getTopSeatsBooked(days);
        res.json({ success: true, data, period: `Last ${days} days` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/bookings/trend', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30;
        const data = await getBookingsTrend(days);
        res.json({ success: true, data, period: `Last ${days} days` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/halls/occupancy', async (req, res) => {
    try {
        const data = await getHallOccupancy();
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Count endpoints
router.get('/count/movies', async (req, res) => {
    try {
        const count = await getMovieCount();
        res.json({ success: true, count });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/count/users', async (req, res) => {
    try {
        const count = await getUserCount();
        res.json({ success: true, count });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/count/bookings', async (req, res) => {
    try {
        const count = await getBookingCount();
        res.json({ success: true, count });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/revenue/total', async (req, res) => {
    try {
        const revenue = await getTotalRevenue();
        res.json({ success: true, revenue });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
