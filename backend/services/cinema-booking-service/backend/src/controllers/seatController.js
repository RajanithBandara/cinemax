// src/controllers/seatController.js
const seatService = require('../services/seatService');
const { validationResult } = require('express-validator');

class SeatController {
  // Get available seats for a show
  async getAvailableSeats(req, res) {
    try {
      const seats = await seatService.getAvailableSeats(req.params.showId);

      res.status(200).json({
        success: true,
        count: seats.length,
        data: seats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Reserve seats
  async reserveSeats(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { seatNumbers, userId } = req.body;
      const result = await seatService.reserveSeats(
        req.params.showId,
        seatNumbers,
        userId
      );

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          reservedSeats: result.reservedSeats,
          reservedUntil: result.reservedUntil
        }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Release expired reservations
  async releaseExpiredReservations(req, res) {
    try {
      const result = await seatService.releaseExpiredReservations(req.params.showId);

      res.status(200).json({
        success: true,
        message: 'Expired reservations released',
        data: {
          modifiedCount: result.modifiedCount
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Block seats
  async blockSeats(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { seatNumbers } = req.body;
      const result = await seatService.blockSeats(req.params.showId, seatNumbers);

      res.status(200).json({
        success: true,
        message: 'Seats blocked successfully',
        data: {
          modifiedCount: result.modifiedCount
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Unblock seats
  async unblockSeats(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { seatNumbers } = req.body;
      const result = await seatService.unblockSeats(req.params.showId, seatNumbers);

      res.status(200).json({
        success: true,
        message: 'Seats unblocked successfully',
        data: {
          modifiedCount: result.modifiedCount
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get seats with pricing
  async getSeatsWithPricing(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { seatNumbers } = req.body;
      const seats = await seatService.getSeatsWithPricing(
        req.params.showId,
        seatNumbers
      );

      const totalAmount = seats.reduce((sum, seat) => sum + seat.price, 0);

      res.status(200).json({
        success: true,
        data: {
          seats,
          totalAmount
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new SeatController();