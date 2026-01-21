// src/routes/simpleBookingRoutes.js
const express = require('express');
const router = express.Router();
const simpleBookingController = require('../controllers/simpleBookingController');

// Create a new simplified booking
router.post('/', simpleBookingController.createSimpleBooking);

// src/routes/simpleBookingRoutes.js
router.get('/booked-seats', simpleBookingController.getBookedSeatsForShow);

// Get booking by booking number
router.get('/number/:bookingNumber', simpleBookingController.getBookingByNumber);

// Get user booking history
router.get('/user/:userId', simpleBookingController.getUserBookings);

// Get all bookings (admin)
router.get('/', simpleBookingController.getAllBookings);

// Cancel booking
router.post('/:bookingNumber/cancel', simpleBookingController.cancelBooking);

module.exports = router;
