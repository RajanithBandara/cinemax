const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const invoiceController = require('../controllers/invoiceController');



router.post('/pay', paymentController.generatePayHereHash);
router.get('/success', paymentController.paymentSuccess);
router.post('/notify', paymentController.paymentNotify);
router.get('/download-ticket', paymentController.downloadTicket);
router.get('/download-invoice', invoiceController.downloadInvoice);

module.exports = router;