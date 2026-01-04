// src/middlewares/validators.js
const { body, param, query } = require('express-validator');

// Show validators
const createShowValidator = [
  body('movieId').notEmpty().withMessage('Movie ID is required'),
  body('movieTitle').notEmpty().withMessage('Movie title is required'),
  body('showDate').isISO8601().withMessage('Valid show date is required'),
  body('showTime').notEmpty().withMessage('Show time is required'),
  body('screenNumber').isInt({ min: 1 }).withMessage('Valid screen number is required'),
  body('format').isIn(['2D', '3D', 'IMAX', '4DX']).withMessage('Valid format is required'),
  body('language').notEmpty().withMessage('Language is required'),
  body('pricing.standard').isFloat({ min: 0 }).withMessage('Valid standard price is required'),
  body('pricing.premium').isFloat({ min: 0 }).withMessage('Valid premium price is required'),
  body('pricing.vip').isFloat({ min: 0 }).withMessage('Valid VIP price is required'),
  body('seatLayout.totalRows').isInt({ min: 1 }).withMessage('Valid total rows is required'),
  body('seatLayout.totalColumns').isInt({ min: 1 }).withMessage('Valid total columns is required')
];

const updateShowStatusValidator = [
  body('status').isIn(['scheduled', 'ongoing', 'completed', 'cancelled'])
    .withMessage('Valid status is required')
];

// Seat validators
const reserveSeatsValidator = [
  body('seatNumbers').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
  body('seatNumbers.*').notEmpty().withMessage('Invalid seat number'),
  body('userId').notEmpty().withMessage('User ID is required')
];

const blockSeatsValidator = [
  body('seatNumbers').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
  body('seatNumbers.*').notEmpty().withMessage('Invalid seat number')
];

const getSeatsWithPricingValidator = [
  body('seatNumbers').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
  body('seatNumbers.*').notEmpty().withMessage('Invalid seat number')
];

// Booking validators
const createBookingValidator = [
  body('showId').notEmpty().withMessage('Show ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('seatNumbers').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
  body('seatNumbers.*').notEmpty().withMessage('Invalid seat number'),
  body('userDetails.name').notEmpty().withMessage('User name is required'),
  body('userDetails.email').isEmail().withMessage('Valid email is required'),
  body('userDetails.phone').notEmpty().withMessage('Phone number is required'),
  body('paymentDetails.method').isIn(['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet'])
    .withMessage('Valid payment method is required'),
  body('paymentDetails.transactionId').notEmpty().withMessage('Transaction ID is required')
];

const cancelBookingValidator = [
  body('cancellationReason').optional().isString().withMessage('Cancellation reason must be a string')
];

module.exports = {
  createShowValidator,
  updateShowStatusValidator,
  reserveSeatsValidator,
  blockSeatsValidator,
  getSeatsWithPricingValidator,
  createBookingValidator,
  cancelBookingValidator
};