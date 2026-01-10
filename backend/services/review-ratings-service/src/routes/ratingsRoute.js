const express = require('express');
const router = express.Router();

const {
    createRating,
    getRatingsByMovie,
    deleteUserRating,
    deleteAllRatingsByMovie,
} = require('../controllers/ratingsController');

router.post('/ratings', createRating);

router.get('/ratings/movie/:movieId', getRatingsByMovie);

router.delete(
    '/ratings/movie/:movieId/user/:userId',
    deleteUserRating
);

router.delete(
    '/ratings/movie/:movieId',
    deleteAllRatingsByMovie
);

module.exports = router;
