// javascript
const express = require('express');
const { createRating, getRatingsByMovie } = require('../controllers/ratingsController');

const router = express.Router();

// POST /ratings
router.post('/ratings', createRating);

// GET /ratings/:movieId
router.get('/ratings/:movieId', getRatingsByMovie);

module.exports = router;
