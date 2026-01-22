const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');
const testEmailController = require('../controllers/testEmailController');

// Send booking confirmation email by bookingId
router.post('/send-confirmation/:bookingId', emailController.sendConfirmationEmail);

// 🧪 TEST EMAIL ENDPOINT
router.get('/test', testEmailController.testEmail);

module.exports = router;