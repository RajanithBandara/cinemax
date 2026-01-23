const Review = require('../models/reviewModel');

const BAD_KEYWORDS = [
    'fuck',
    'shit',
    'bitch',
    'asshole',
    'idiot',
    'stupid',
    'bastard',
    'dumb'
];

function containsBadWords(text = '') {
    const lower = String(text).toLowerCase();
    return BAD_KEYWORDS.some((w) => lower.includes(w));
}

async function createReview(req, res) {
    try {
        const { userId, movieId, review } = req.body;

        if (!userId || !movieId) {
            return res.status(400).json({ error: 'userId and movieId are required' });
        }

        const reviewText = review || '';
        const hasBadWords = containsBadWords(reviewText);

        // Find existing review by same user for same movie
        let existingReview = await Review.findOne({ userId, movieId });

        if (existingReview) {
            existingReview.review = reviewText;
            existingReview.isBlocked = hasBadWords;
            existingReview.blockedReason = hasBadWords
                ? 'Contains inappropriate language'
                : null;

            await existingReview.save();

            return res.status(200).json({
                message: hasBadWords
                    ? 'Review updated but blocked due to bad language'
                    : 'Review updated successfully',
                review: existingReview,
            });
        }

        // Create new review
        const newReview = await Review.create({
            userId,
            movieId,
            review: reviewText,
            isBlocked: hasBadWords,
            blockedReason: hasBadWords ? 'Contains inappropriate language' : null,
        });

        return res.status(201).json({
            message: hasBadWords
                ? 'Review created but blocked due to bad language'
                : 'Review created successfully',
            review: newReview,
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
}

/**
 * Get reviews for a movie (PUBLIC)
 * Only returns NOT blocked reviews so bad ones won't show under the movie.
 */
async function getReviewsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        if (!movieId) {
            return res.status(400).json({ error: 'movieId is required' });
        }

        const reviews = await Review.find({
            movieId,
            isBlocked: false,
        }).sort({ createdAt: -1 });

        return res.json({
            movieId,
            count: reviews.length,
            reviews,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

/**
 * (OPTIONAL) Get ALL reviews for a movie (ADMIN / MANAGER)
 * This includes blocked reviews too, for moderation.
 */
async function getAllReviewsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        if (!movieId) {
            return res.status(400).json({ error: 'movieId is required' });
        }

        const reviews = await Review.find({ movieId }).sort({ createdAt: -1 });

        return res.json({
            movieId,
            count: reviews.length,
            reviews,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

/**
 * Delete a review (same behavior as your existing code)
 * - If userId query is provided -> delete only that user's review for the movie
 * - Else -> delete all reviews for that movie
 */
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

/**
 * Delete a specific user's review (same as your existing function)
 */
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

/**
 * (OPTIONAL) Admin moderation:
 * Block or Unblock a review by reviewId
 *
 * Body:
 * { "isBlocked": true/false, "blockedReason": "..." }
 */
async function setReviewBlockStatus(req, res) {
    try {
        const { reviewId } = req.params;
        const { isBlocked, blockedReason } = req.body;

        if (!reviewId) {
            return res.status(400).json({ error: 'reviewId is required' });
        }

        if (typeof isBlocked !== 'boolean') {
            return res.status(400).json({ error: 'isBlocked must be true or false' });
        }

        const updated = await Review.findByIdAndUpdate(
            reviewId,
            {
                $set: {
                    isBlocked,
                    blockedReason: isBlocked ? (blockedReason || 'Blocked by admin') : null,
                },
            },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ error: 'Review not found' });
        }

        return res.json({
            message: isBlocked ? 'Review blocked' : 'Review unblocked',
            review: updated,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

module.exports = {
    createReview,
    getReviewsByMovie,
    getAllReviewsByMovie,      // optional
    deleteReview,
    deleteUserReview,
    setReviewBlockStatus,      // optional
};
