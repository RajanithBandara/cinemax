const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, required: true, unique: true },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    customerName: { type: String, required: true },
    movieName: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    issueDate: { type: Date, default: Date.now },
    pdfUrl: { type: String } 
}, { timestamps: true });

module.exports = mongoose.model('Invoice', InvoiceSchema);
