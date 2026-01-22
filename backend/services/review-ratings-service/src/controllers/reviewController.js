const Review = require('../models/reviewModel');
const { moderateContent } = require('../utils/contentModeration');

async function createReview(req, res) {
    try {
        const { userId, movieId, review } = req.body;

        if (!userId || !movieId) {
            return res
                .status(400)
                .json({ error: 'userId and movieId are required' });
        }

        // MODERATE CONTENT
        const moderation = moderateContent(review);
        
        // Check for spam (multiple reviews quickly)
        const recentReviews = await Review.find({
            userId,
            createdAt: { $gte: new Date(Date.now() - 60000) } // Last 1 minute
        });
        
        if (recentReviews.length >= 3) {
            moderation.isBlocked = true;
            moderation.reason = 'Too many reviews in short time (spam)';
            moderation.severity = 'high';
        }

        let existingReview = await Review.findOne({ userId, movieId });

        if (existingReview) {
            // Update existing review
            existingReview.review = review || '';
            existingReview.isBlocked = moderation.isBlocked;
            existingReview.blockReason = moderation.reason;
            existingReview.isApproved = !moderation.isBlocked && !moderation.needsApproval;
            existingReview.isRejected = false;
            await existingReview.save();

            return res.status(200).json({
                message: moderation.isBlocked 
                    ? `Review blocked: ${moderation.reason}` 
                    : moderation.needsApproval 
                        ? `Review pending approval: ${moderation.reason}`
                        : 'Review updated successfully',
                review: existingReview,
                moderation: {
                    isBlocked: moderation.isBlocked,
                    needsApproval: moderation.needsApproval,
                    reason: moderation.reason
                }
            });
        }

        // Create new review
        const newReview = await Review.create({
            userId,
            movieId,
            review: review || '',
            isBlocked: moderation.isBlocked,
            blockReason: moderation.reason,
            isApproved: !moderation.isBlocked && !moderation.needsApproval,
            isRejected: false
        });

        return res.status(201).json({
            message: moderation.isBlocked 
                ? `Review blocked: ${moderation.reason}` 
                : moderation.needsApproval 
                    ? `Review pending approval: ${moderation.reason}`
                    : 'Review created successfully',
            review: newReview,
            moderation: {
                isBlocked: moderation.isBlocked,
                needsApproval: moderation.needsApproval,
                reason: moderation.reason
            }
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
}

async function getReviewsByMovie(req, res) {
    try {
        const { movieId } = req.params;

        // ONLY SHOW APPROVED & NON-BLOCKED REVIEWS
        const reviews = await Review.find({ 
            movieId,
            isBlocked: false,
            isApproved: true
        }).sort({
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

//  ADMIN: Get pending reviews
async function getPendingReviews(req, res) {
    try {
        const pendingReviews = await Review.find({ 
            isApproved: false,
            isRejected: false,
            isBlocked: false  // Not auto-blocked, just needs approval
        }).sort({ createdAt: -1 });

        return res.json({
            count: pendingReviews.length,
            reviews: pendingReviews
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

//  ADMIN: Get blocked reviews
async function getBlockedReviews(req, res) {
    try {
        const blockedReviews = await Review.find({ 
            isBlocked: true
        }).sort({ createdAt: -1 });

        return res.json({
            count: blockedReviews.length,
            reviews: blockedReviews
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

// ADMIN: Approve review
async function approveReview(req, res) {
    try {
        const { reviewId } = req.params;
        const { adminId } = req.body;

        const review = await Review.findByIdAndUpdate(
            reviewId,
            { 
                isApproved: true,
                isRejected: false,
                isBlocked: false,
                approvedAt: new Date(),
                moderatedBy: adminId || 'admin'
            },
            { new: true }
        );

        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }

        return res.json({ 
            message: 'Review approved successfully',
            review 
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

// ADMIN: Reject review
async function rejectReview(req, res) {
    try {
        const { reviewId } = req.params;
        const { reason, adminId } = req.body;

        const review = await Review.findByIdAndUpdate(
            reviewId,
            { 
                isApproved: false,
                isRejected: true,
                rejectionReason: reason || 'Inappropriate content',
                rejectedAt: new Date(),
                moderatedBy: adminId || 'admin'
            },
            { new: true }
        );

        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }

        return res.json({ 
            message: 'Review rejected successfully',
            review 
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
    getPendingReviews,     // 🆕 NEW
    getBlockedReviews,     // 🆕 NEW
    approveReview,         // 🆕 NEW
    rejectReview,          // 🆕 NEW
    deleteReview,
    deleteUserReview
};