// src/models/Show.js
const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
  movieId: {
    type: String,
    required: true,
    trim: true
  },
  movieTitle: {
    type: String,
    required: true,
    trim: true
  },
  showDate: {
    type: Date,
    required: true
  },
  showTime: {
    type: String,
    required: true,
    trim: true
  },
  screenNumber: {
    type: Number,
    required: true,
    min: 1
  },
  format: {
    type: String,
    enum: ['2D', '3D', 'IMAX', '4DX'],
    required: true
  },
  language: {
    type: String,
    required: true,
    trim: true
  },
  pricing: {
    standard: {
      type: Number,
      required: true,
      min: 0
    },
    premium: {
      type: Number,
      required: true,
      min: 0
    },
    vip: {
      type: Number,
      required: true,
      min: 0
    }
  },
  seatLayout: {
    totalRows: {
      type: Number,
      required: true,
      min: 1
    },
    totalColumns: {
      type: Number,
      required: true,
      min: 1
    }
  },
  status: {
    type: String,
    enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
showSchema.index({ movieId: 1, showDate: 1, showTime: 1 });
showSchema.index({ showDate: 1, status: 1 });
showSchema.index({ screenNumber: 1, showDate: 1 });

module.exports = mongoose.model('Show', showSchema);