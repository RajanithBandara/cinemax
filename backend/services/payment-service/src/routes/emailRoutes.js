const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

// Send booking confirmation email by bookingId
router.post('/send-confirmation/:bookingId', emailController.sendConfirmationEmail);

module.exports = router;