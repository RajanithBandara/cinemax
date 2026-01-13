// src/models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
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
  showId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Show',
    required: true
  },
  // Embedded show details for quick access
  showDetails: {
    movieTitle: {
      type: String,
      required: true
    },
    showDate: {
      type: Date,
      required: true
    },
    showTime: {
      type: String,
      required: true
    },
    screenNumber: {
      type: Number,
      required: true
    },
    format: {
      type: String,
      required: true
    },
    language: {
      type: String,
      required: true
    }
  },
  // Embedded seat details
  selectedSeats: [{
    seatNumber: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['standard', 'premium', 'vip'],
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  // Embedded payment details
  payment: {
    method: {
      type: String,
      enum: ['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet'],
      required: true
    },
    transactionId: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending'
    },
    paidAt: {
      type: Date
    }
  },
  bookingStatus: {
    type: String,
    enum: ['confirmed', 'cancelled', 'refunded'],
    default: 'confirmed'
  },
  cancellationReason: {
    type: String,
    trim: true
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
bookingSchema.index({ bookingNumber: 1 });
bookingSchema.index({ userId: 1, bookingDate: -1 });
bookingSchema.index({ showId: 1, bookingStatus: 1 });
bookingSchema.index({ 'showDetails.showDate': 1 });
bookingSchema.index({ bookingNumber: 1 });

module.exports = mongoose.model('Booking', bookingSchema);