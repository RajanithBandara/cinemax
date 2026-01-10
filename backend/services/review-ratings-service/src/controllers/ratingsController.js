const Rating = require('../models/ratingModel');

async function createRating(req, res) {
    try {
        const { userId, movieId, rating } = req.body;

        if (!userId || !movieId || rating === undefined) {
            return res
                .status(400)
                .json({ error: 'userId, movieId and rating are required' });
        }

        if (typeof rating !== 'number' || rating < 0 || rating > 5) {
            return res
                .status(400)
                .json({ error: 'rating must be a number between 0 and 5' });
        }

        const existingRating = await Rating.findOne({ userId, movieId });

        if (existingRating) {
            existingRating.rating = rating;
            await existingRating.save();
            return res.status(200).json(existingRating);
        }

        const newRating = await Rating.create({ userId, movieId, rating });
        return res.status(201).json(newRating);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
}

async function getRatingsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        const ratings = await Rating.find({ movieId });

        const count = ratings.length;
        const averageRating =
            count === 0
                ? 0
                : Number(
                    (
                        ratings.reduce((sum, r) => sum + r.rating, 0) /
                        count
                    ).toFixed(2)
                );

        return res.json({
            movieId,
            count,
            averageRating,
            ratings,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

async function deleteUserRating(req, res) {
    try {
        const { movieId, userId } = req.params;

        const result = await Rating.deleteOne({ movieId, userId });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                error: 'Rating not found for this user and movie',
            });
        }

        return res.json({
            message: 'User rating deleted successfully',
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

async function deleteAllRatingsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        await Rating.deleteMany({ movieId });

        return res.json({
            message: 'All ratings for the movie deleted successfully',
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

module.exports = {
    createRating,
    getRatingsByMovie,
    deleteUserRating,
    deleteAllRatingsByMovie,
};
