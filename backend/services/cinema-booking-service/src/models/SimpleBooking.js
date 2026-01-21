// src/models/SimpleBooking.js
const mongoose = require('mongoose');

const simpleBookingSchema = new mongoose.Schema({
  // Booking Identification
  bookingNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  transactionId: {
    type: String,
    required: true,
    trim: true
  },

  // User Information
  userId: {
    type: String,
    required: true,
    trim: true
  },
  userName: {
    type: String,
    required: true,
    trim: true
  },
  userEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  userPhone: {
    type: String,
    required: true,
    trim: true
  },

  // Movie & Show Information
  movieId: {
    type: String,
    required: true
  },
  movieTitle: {
    type: String,
    required: true
  },
  cinemaHall: {
    type: String,
    required: true
  },
  showDate: {
    type: String,
    required: true
  },
  showTime: {
    type: String,
    required: true
  },

  // Seat Information - ONLY user's booked seats (simple array)
  seats: [{
    type: String,
    required: true
  }],
  totalSeats: {
    type: Number,
    required: true,
    min: 1
  },

  // Payment Information
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'completed'
  },

  // Booking Status
  bookingStatus: {
    type: String,
    enum: ['confirmed', 'cancelled', 'refunded'],
    default: 'confirmed'
  },

  // Timestamps
  bookingDate: {
    type: Date,
    required: true
  },
  cancelledAt: {
    type: Date
  },

  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
simpleBookingSchema.index({ bookingNumber: 1 });
simpleBookingSchema.index({ userId: 1, bookingDate: -1 });
simpleBookingSchema.index({ transactionId: 1 });
simpleBookingSchema.index({ movieId: 1 });
simpleBookingSchema.index({ userEmail: 1 });

module.exports = mongoose.model('SeatBooking', simpleBookingSchema);
