// src/routes/bookingRoutes.js
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { createBookingValidator, cancelBookingValidator } = require('../middlewares/validators');

// Create a new booking
router.post('/', createBookingValidator, bookingController.createBooking);

// Get booking by booking number
router.get('/number/:bookingNumber', bookingController.getBookingByNumber);

// Get user booking history
router.get('/user/:userId', bookingController.getUserBookings);

// Cancel booking
router.post('/:bookingNumber/cancel', cancelBookingValidator, bookingController.cancelBooking);

// Get bookings by show
router.get('/show/:showId', bookingController.getBookingsByShow);

// Get booking statistics for a show
router.get('/show/:showId/stats', bookingController.getBookingStats);

// Calculate revenue
router.get('/revenue', bookingController.calculateRevenue);

module.exports = router;