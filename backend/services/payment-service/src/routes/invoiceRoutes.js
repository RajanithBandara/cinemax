const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');

// Download invoice PDF by bookingId
router.get('/download/:bookingId', invoiceController.downloadInvoice);

// Get invoice data as JSON
router.get('/data/:bookingId', invoiceController.getInvoiceData);

module.exports = router;