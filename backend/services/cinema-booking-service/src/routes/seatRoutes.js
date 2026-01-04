// src/routes/seatRoutes.js
const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seatController');
const { 
  reserveSeatsValidator, 
  blockSeatsValidator,
  getSeatsWithPricingValidator 
} = require('../middlewares/validators');

// Get available seats for a show
router.get('/:showId/available', seatController.getAvailableSeats);

// Reserve seats (10-minute hold)
router.post('/:showId/reserve', reserveSeatsValidator, seatController.reserveSeats);

// Get seats with pricing
router.post('/:showId/pricing', getSeatsWithPricingValidator, seatController.getSeatsWithPricing);

// Release expired reservations
router.post('/:showId/release-expired', seatController.releaseExpiredReservations);

// Block seats (for maintenance)
router.post('/:showId/block', blockSeatsValidator, seatController.blockSeats);

// Unblock seats
router.post('/:showId/unblock', blockSeatsValidator, seatController.unblockSeats);

module.exports = router;