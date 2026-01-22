// ratingsRoutes.js or similar
const express = require('express');
const router = express.Router();
const ratingsController = require('../controllers/ratingsController');

// Existing routes
router.post('/ratings', ratingsController.createRating);
router.get('/ratings/movie/:movieId', ratingsController.getRatingsByMovie);
router.delete('/ratings/:movieId/:userId', ratingsController.deleteUserRating);
router.delete('/ratings/movie/:movieId', ratingsController.deleteAllRatingsByMovie);

// 🆕 ADD THESE NEW ROUTES
router.get('/ratings/pending', ratingsController.getPendingRatings);
router.put('/ratings/approve/:ratingId', ratingsController.approveRating);
router.put('/ratings/reject/:ratingId', ratingsController.rejectRating);

module.exports = router;