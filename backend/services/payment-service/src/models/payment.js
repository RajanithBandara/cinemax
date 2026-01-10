const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
    bookingId: { type: String, required: true },
    customerId: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'LKR' },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    transactionId: { type: String }, 
}, { timestamps: true });

module.exports = mongoose.model('Payment', PaymentSchema);
