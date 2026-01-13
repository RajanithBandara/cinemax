// src/routes/showRoutes.js
const express = require('express');
const router = express.Router();
const showController = require('../controllers/showController');
const { createShowValidator, updateShowStatusValidator } = require('../middlewares/validators');

// Create a new show with seat generation
router.post('/', createShowValidator, showController.createShow);

// Get show by ID
router.get('/:id', showController.getShow);

// Get available shows with filters
router.get('/', showController.getAvailableShows);

// Update show status
router.patch('/:id/status', updateShowStatusValidator, showController.updateShowStatus);

// Get show occupancy
router.get('/:id/occupancy', showController.getShowOccupancy);

// Delete/cancel show
router.delete('/:id', showController.deleteShow);

module.exports = router;