const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    movieId: { type: String, required: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    comment: { type: String },
    
    // 🆕 ADD MOVIE NAME
    movieName: { type: String },
    
    // Moderation fields
    isBlocked: { type: Boolean, default: false },
    blockReason: { type: String },
    
    isApproved: { type: Boolean, default: false },
    isRejected: { type: Boolean, default: false },
    rejectionReason: { type: String },
    
    approvedAt: { type: Date },
    rejectedAt: { type: Date },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rating', ratingSchema);