const Rating = require('../models/ratingModel');

async function createRating(req, res) {
    try {
        const { userId, movieId, rating } = req.body;

        if (!userId || !movieId || rating === undefined) {
            return res
                .status(400)
                .json({ error: 'userId, movieId and rating are required' });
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
                        ratings.reduce((sum, r) => sum + r.rating, 0) / count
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

module.exports = {
    createRating,
    getRatingsByMovie,
};
