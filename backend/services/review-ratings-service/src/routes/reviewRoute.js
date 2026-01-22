const express = require('express');
const router = express.Router();

const {
    createReview,
    getReviewsByMovie,
    getPendingReviews,    // 🆕 NEW
    getBlockedReviews,    // 🆕 NEW
    approveReview,        // 🆕 NEW
    rejectReview,         // 🆕 NEW
    deleteReview,
    deleteUserReview,
} = require('../controllers/reviewController');

// Existing routes
router.post('/reviews', createReview);
router.get('/reviews/:movieId', getReviewsByMovie);
router.delete('/reviews/:movieId', deleteReview);
router.delete('/reviews/:movieId/user/:userId', deleteUserReview);

// 🆕 NEW ADMIN ROUTES
router.get('/reviews/admin/pending', getPendingReviews);
router.get('/reviews/admin/blocked', getBlockedReviews);
router.put('/reviews/admin/approve/:reviewId', approveReview);
router.put('/reviews/admin/reject/:reviewId', rejectReview);

module.exports = router;