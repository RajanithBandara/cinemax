const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const invoiceController = require('../controllers/invoiceController');

// Payment routes
router.post('/pay', paymentController.generatePayHereHash);
router.get('/success', paymentController.paymentSuccess);
router.post('/notify', paymentController.paymentNotify);

router.post('/status', paymentController.updatePaymentStatus);


router.post('/force-success', paymentController.forceMarkSuccess);


router.get('/:bookingId', paymentController.getPaymentDetails);


router.get('/', paymentController.getAllPayments);


router.get('/download-invoice', invoiceController.downloadInvoice);

module.exports = router;