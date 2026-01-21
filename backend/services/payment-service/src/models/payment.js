const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
    bookingId: { 
        type: String, 
        required: true,
        unique: true,
        index: true
    },
    customerId: { 
        type: String, 
        required: true,
        index: true
    },
    amount: { 
        type: Number, 
        required: true 
    },
    paidAmount: {
        type: Number
    },
    currency: { 
        type: String, 
        default: 'LKR' 
    },
    status: { 
        type: String, 
        enum: ['pending', 'success', 'failed', 'cancelled'], 
        default: 'pending',
        index: true
    },
    transactionId: { 
        type: String,
        unique: true,
        sparse: true
    },
    ticketId: {  
        type: String,
       
    },
    hash: {
        type: String,
        required: true
    },
    customerName: {
        type: String,
        required: true
    },
    customerEmail: {
        type: String,
        required: true
    },
    customerPhone: {  // ✅ ADD THIS FIELD (used in booking payload)
        type: String
    },
    // Booking details
    movieName: {
        type: String
    },
    seatNumbers: [{
        type: String
    }],
    showTime: {
        type: String
    },
    showDate: {
        type: String
    },
    theaterName: {
        type: String
    },
    hallNumber: {
        type: Number
    },
    screenType: {
        type: String
    },
    audioSystem: {
        type: String
    },
    paymentVerified: {
        type: Boolean,
        default: false
    },
    paidAt: {
        type: Date
    }
}, { 
    timestamps: true 
});

// Index for faster queries
PaymentSchema.index({ bookingId: 1, status: 1 });
PaymentSchema.index({ customerId: 1, createdAt: -1 });
PaymentSchema.index({ ticketId: 1 });

module.exports = mongoose.model('Payment', PaymentSchema);