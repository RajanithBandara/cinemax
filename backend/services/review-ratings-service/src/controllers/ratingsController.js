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
            // Reset moderation status when updated
            existingRating.isApproved = false;
            existingRating.isRejected = false;
            await existingRating.save();
            return res.status(200).json({ 
                ...existingRating.toObject(),
                message: 'Rating updated and pending approval'
            });
        }

        const newRating = await Rating.create({ 
            userId, 
            movieId, 
            rating,
            isApproved: false,  // Requires admin approval
            isRejected: false,
            createdAt: new Date()
        });
        
        return res.status(201).json({ 
            ...newRating.toObject(),
            message: 'Rating submitted for approval'
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
}

async function getRatingsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        // Only show APPROVED ratings to regular users
        const ratings = await Rating.find({ 
            movieId,
            isApproved: true,
            isRejected: false
        });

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

// 🆕 Admin: Get pending reviews
async function getPendingRatings(req, res) {
    try {
        const pendingRatings = await Rating.find({ 
            isApproved: false,
            isRejected: false
        }).sort({ createdAt: -1 });

        return res.json({
            count: pendingRatings.length,
            ratings: pendingRatings
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

// 🆕 Admin: Approve review
async function approveRating(req, res) {
    try {
        const { ratingId } = req.params;

        const rating = await Rating.findByIdAndUpdate(
            ratingId,
            { 
                isApproved: true,
                isRejected: false,
                approvedAt: new Date()
            },
            { new: true }
        );

        if (!rating) {
            return res.status(404).json({ error: 'Rating not found' });
        }

        return res.json({ 
            message: 'Rating approved successfully',
            rating 
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

// 🆕 Admin: Reject/Block review
async function rejectRating(req, res) {
    try {
        const { ratingId } = req.params;
        const { reason } = req.body;

        const rating = await Rating.findByIdAndUpdate(
            ratingId,
            { 
                isApproved: false,
                isRejected: true,
                rejectionReason: reason || 'Inappropriate content',
                rejectedAt: new Date()
            },
            { new: true }
        );

        if (!rating) {
            return res.status(404).json({ error: 'Rating not found' });
        }

        return res.json({ 
            message: 'Rating rejected successfully',
            rating 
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
    getPendingRatings,    // 🆕 NEW
    approveRating,        // 🆕 NEW
    rejectRating,         // 🆕 NEW
    deleteUserRating,
    deleteAllRatingsByMovie,
};