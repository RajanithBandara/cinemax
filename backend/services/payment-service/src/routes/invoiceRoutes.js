const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');

router.get('/download', invoiceController.downloadInvoice);

module.exports = router;