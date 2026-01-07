const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController.js');



router.post('/pay', paymentController.generatePayHereHash);
router.get('/success', paymentController.paymentSuccess);
router.post('/notify', paymentController.paymentNotify);

module.exports = router;