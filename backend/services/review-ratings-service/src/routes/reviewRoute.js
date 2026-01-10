const express = require('express');
const router = express.Router();

const {
    createReview,
    getReviewsByMovie,
    deleteReview,
    deleteUserReview,
} = require('../controllers/reviewController');

router.post('/reviews', createReview);

router.get('/reviews/:movieId', getReviewsByMovie);

router.delete('/reviews/:movieId', deleteReview);

router.delete('/reviews/:movieId/user/:userId', deleteUserReview);

module.exports = router;
