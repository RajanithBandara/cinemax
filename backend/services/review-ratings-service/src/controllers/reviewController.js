// javascript
// `backend/services/review-ratings-service/src/controllers/reviewController.js`

const Review = require('../models/reviewModel');

// POST \`/reviews\`
// Body: { userId, movieId, review }
async function createReview(req, res) {
    try {
        const { userId, movieId, review } = req.body;

        if (!userId || !movieId) {
            return res
                .status(400)
                .json({ error: 'userId and movieId are required' });
        }

        const newReview = await Review.create({
            userId,
            movieId,
            review: review || '',
        });

        return res.status(201).json(newReview);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
}

// GET \`/reviews/:movieId\`
async function getReviewsByMovie(req, res) {
    try {
        const { movieId } = req.params;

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

module.exports = {
    createReview,
    getReviewsByMovie,
};
