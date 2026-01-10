const Review = require('../models/reviewModel');

async function createReview(req, res) {
    try {
        const { userId, movieId, review } = req.body;

        if (!userId || !movieId) {
            return res
                .status(400)
                .json({ error: 'userId and movieId are required' });
        }

        let existingReview = await Review.findOne({ userId, movieId });

        if (existingReview) {
            // Update existing review
            existingReview.review = review || '';
            await existingReview.save();

            return res.status(200).json({
                message: 'Review updated successfully',
                review: existingReview,
            });
        }

        // Create new review
        const newReview = await Review.create({
            userId,
            movieId,
            review: review || '',
        });

        return res.status(201).json({
            message: 'Review created successfully',
            review: newReview,
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
}

async function getReviewsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        const reviews = await Review.find({ movieId }).sort({
            createdAt: -1,
        });

        return res.json({
            movieId,
            count: reviews.length,
            reviews,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}


async function deleteReview(req, res) {
    try {
        const { movieId } = req.params;
        const { userId } = req.query;

        if (!movieId) {
            return res.status(400).json({ error: 'movieId is required' });
        }

        if (userId) {
            const result = await Review.deleteOne({ movieId, userId });

            if (result.deletedCount === 0) {
                return res.status(404).json({
                    error: 'Review not found for this user and movie',
                });
            }

            return res.json({
                message: 'User review deleted successfully',
            });
        }

        // Delete all reviews for the movie
        await Review.deleteMany({ movieId });

        return res.json({
            message: 'All reviews for the movie deleted successfully',
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

async function deleteUserReview(req, res) {
    try {
        const { movieId, userId } = req.params;

        if (!movieId || !userId) {
            return res.status(400).json({
                error: 'movieId and userId are required',
            });
        }

        const result = await Review.deleteOne({ movieId, userId });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                error: 'Review not found for this user and movie',
            });
        }

        return res.json({
            message: 'User review deleted successfully',
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

module.exports = {
    createReview,
    getReviewsByMovie,
    deleteReview,
    deleteUserReview
};
