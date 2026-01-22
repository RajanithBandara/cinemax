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

// Test endpoint (add to paymentRoutes.js)
router.post('/test-email/:bookingId', async (req, res) => {
    try {
        const { bookingId } = req.params;
        const axios = require('axios');
        
        const response = await axios.post(
            `http://localhost:4006/api/emails/send-confirmation/${bookingId}`
        );
        
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;