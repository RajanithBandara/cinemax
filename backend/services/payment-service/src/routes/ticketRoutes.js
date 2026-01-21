const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');

// Download ticket PDF by bookingId
router.get('/download/:bookingId', ticketController.downloadTicket);

// Get ticket data as JSON
router.get('/data/:bookingId', ticketController.getTicketData);

module.exports = router;