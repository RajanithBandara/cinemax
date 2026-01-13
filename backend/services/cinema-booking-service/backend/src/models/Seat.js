// src/models/Seat.js
const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  showId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Show',
    required: true
  },
  seatNumber: {
    type: String,
    required: true,
    trim: true
  },
  row: {
    type: String,
    required: true,
    trim: true
  },
  column: {
    type: Number,
    required: true,
    min: 1
  },
  type: {
    type: String,
    enum: ['standard', 'premium', 'vip'],
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'booked', 'blocked'],
    default: 'available'
  },
  reservedUntil: {
    type: Date,
    default: null
  },
  reservedBy: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound index for unique seat per show
seatSchema.index({ showId: 1, seatNumber: 1 }, { unique: true });
seatSchema.index({ showId: 1, status: 1 });
seatSchema.index({ reservedUntil: 1 });

// Method to check if reservation is expired
seatSchema.methods.isReservationExpired = function() {
  if (!this.reservedUntil) return false;
  return new Date() > this.reservedUntil;
};

module.exports = mongoose.model('Seat', seatSchema);