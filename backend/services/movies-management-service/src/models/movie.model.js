// src/models/movie.model.js
const mongoose = require('mongoose');

// Embedded Image Schema
const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: [true, 'Image URL is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['poster', 'banner', 'thumbnail', 'gallery'],
    required: [true, 'Image type is required']
  },
  isPrimary: {
    type: Boolean,
    default: false
  },
  altText: {
    type: String,
    trim: true,
    default: ''
  }
}, { _id: true });

// Embedded Video Schema
const videoSchema = new mongoose.Schema({
  url: {
    type: String,
    required: [true, 'Video URL is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['trailer', 'teaser', 'behind-scenes'],
    required: [true, 'Video type is required']
  },
  title: {
    type: String,
    required: [true, 'Video title is required'],
    trim: true
  },
  duration: {
    type: Number,
    required: [true, 'Video duration is required'],
    min: [1, 'Duration must be at least 1 second']
  },
  thumbnailUrl: {
    type: String,
    trim: true,
    default: ''
  }
}, { _id: true });

// Main Movie Schema
const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Movie description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  duration: {
    type: Number,
    required: [true, 'Movie duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  genre: {
    type: [String],
    required: [true, 'At least one genre is required'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'At least one genre must be specified'
    }
  },
  language: {
    type: String,
    required: [true, 'Language is required'],
    trim: true
  },
  releaseDate: {
    type: Date,
    required: [true, 'Release date is required']
  },
  rating: {
    type: Number,
    min: [0, 'Rating cannot be less than 0'],
    max: [10, 'Rating cannot exceed 10'],
    default: 0
  },
  director: {
    type: String,
    required: [true, 'Director name is required'],
    trim: true
  },
  cast: {
    type: [String],
    required: [true, 'At least one cast member is required'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'At least one cast member must be specified'
    }
  },
  images: {
    type: [imageSchema],
    default: []
  },
  videos: {
    type: [videoSchema],
    default: []
  },
  status: {
    type: String,
    enum: ['upcoming', 'now-showing', 'ended'],
    default: 'upcoming'
  },
  hallcode:{
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
movieSchema.index({ title: 1 });
movieSchema.index({ status: 1, isActive: 1 });
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ genre: 1 });

// Virtual for primary poster
movieSchema.virtual('primaryPoster').get(function() {
  const primaryImage = this.images.find(img => img.isPrimary && img.type === 'poster');
  return primaryImage || this.images.find(img => img.type === 'poster');
});

// Static method to find active movies
movieSchema.statics.findActive = function(filter = {}) {
  return this.find({ ...filter, isActive: true });
};

// Instance method for soft delete
movieSchema.methods.softDelete = function() {
  this.isActive = false;
  return this.save();
};

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;