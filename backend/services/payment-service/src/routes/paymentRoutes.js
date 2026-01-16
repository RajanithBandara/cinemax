const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const invoiceController = require('../controllers/invoiceController');

// Payment routes
router.post('/pay', paymentController.generatePayHereHash);
router.get('/success', paymentController.paymentSuccess);
router.post('/notify', paymentController.paymentNotify);

// Get payment details
router.get('/:bookingId', paymentController.getPaymentDetails);

// Get all payments (admin)
router.get('/', paymentController.getAllPayments);

// Invoice routes
router.get('/download-invoice', invoiceController.downloadInvoice);

module.exports = router;