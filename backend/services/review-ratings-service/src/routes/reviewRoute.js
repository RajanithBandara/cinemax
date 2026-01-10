const express = require('express');
const { createReview, getReviewsByMovie } = require('../controllers/reviewController');

const router = express.Router();

// POST /reviews
router.post('/reviews', createReview);

// GET /reviews/:movieId
router.get('/reviews/:movieId', getReviewsByMovie);

module.exports = router;
