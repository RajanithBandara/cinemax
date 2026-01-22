const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    movieId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    review: { type: String, default: '' },
    
    // 🆕 ADD MODERATION FIELDS
    isBlocked: { type: Boolean, default: false },
    blockReason: { type: String },
    
    isApproved: { type: Boolean, default: true },  // Auto-approve by default
    isRejected: { type: Boolean, default: false },
    rejectionReason: { type: String },
    
    approvedAt: { type: Date },
    rejectedAt: { type: Date },
    moderatedBy: { type: String }  // Admin who approved/rejected
}, { timestamps: true });

module.exports = mongoose.model('Review', ReviewSchema);