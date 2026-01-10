const mongoose = require('mongoose');

const RatingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    movieId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    review: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Review', RatingSchema);