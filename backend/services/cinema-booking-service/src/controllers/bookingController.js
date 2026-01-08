// src/controllers/bookingController.js
const bookingService = require('../services/bookingService');
const { validationResult } = require('express-validator');

class BookingController {
  // Create a new booking
  async createBooking(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const booking = await bookingService.createBooking(req.body);

      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get booking by booking number
  async getBookingByNumber(req, res) {
    try {
      const booking = await bookingService.getBookingByNumber(req.params.bookingNumber);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get user booking history
  async getUserBookings(req, res) {
    try {
      const filters = {
        status: req.query.status,
        fromDate: req.query.fromDate,
        toDate: req.query.toDate
      };

      const bookings = await bookingService.getUserBookings(req.params.userId, filters);

      res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Cancel booking
  async cancelBooking(req, res) {
    try {
      const { cancellationReason } = req.body;
      const booking = await bookingService.cancelBooking(
        req.params.bookingNumber,
        cancellationReason
      );

      res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: booking
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get bookings by show
  async getBookingsByShow(req, res) {
    try {
      const bookings = await bookingService.getBookingsByShow(req.params.showId);

      res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Calculate revenue
  async calculateRevenue(req, res) {
    try {
      const filters = {
        showId: req.query.showId,
        movieTitle: req.query.movieTitle,
        fromDate: req.query.fromDate,
        toDate: req.query.toDate
      };

      const revenue = await bookingService.calculateRevenue(filters);

      res.status(200).json({
        success: true,
        data: revenue
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get booking statistics for a show
  async getBookingStats(req, res) {
    try {
      const stats = await bookingService.getBookingStats(req.params.showId);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new BookingController();