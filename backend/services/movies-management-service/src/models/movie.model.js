// src/models/movie.model.js
const mongoose = require('mongoose');

// Embedded Image Schema
const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: [true, 'Image URL is required'],
    trim: true
  },
  key: {
    type: String,
    trim: true,
    default: ''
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

// Pricing Schema - Base prices per seat category
const seatCategoryPricingSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['REGULAR', 'VIP', 'PREMIUM', 'ACCESSIBLE'],
    required: [true, 'Seat category is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  }
}, { _id: false });

// Time-slot pricing (optional)
const timeSlotPricingSchema = new mongoose.Schema({
  slotType: {
    type: String,
    enum: ['WEEKDAY_MATINEE', 'WEEKDAY_EVENING', 'WEEKEND_MATINEE', 'WEEKEND_EVENING', 'HOLIDAY'],
    required: [true, 'Slot type is required']
  },
  multiplier: {
    type: Number,
    required: [true, 'Price multiplier is required'],
    min: [0, 'Multiplier cannot be negative'],
    default: 1.0
  }
}, { _id: false });

// Hall-specific pricing override (optional)
const hallPricingOverrideSchema = new mongoose.Schema({
  hallId: {
    type: String,
    required: [true, 'Hall ID is required'],
    trim: true
  },
  categoryPricing: {
    type: [seatCategoryPricingSchema],
    required: [true, 'Category pricing is required'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'At least one seat category price must be specified'
    }
  }
}, { _id: false });

// Main Pricing Schema
const pricingSchema = new mongoose.Schema({
  currency: {
    type: String,
    default: 'LKR',
    trim: true,
    uppercase: true
  },
  basePricing: {
    type: [seatCategoryPricingSchema],
    required: [true, 'Base pricing is required'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'At least one seat category price must be specified'
    }
  },
  timeSlotPricing: {
    type: [timeSlotPricingSchema],
    default: []
  },
  hallOverrides: {
    type: [hallPricingOverrideSchema],
    default: []
  },
  convenienceFee: {
    type: Number,
    default: 0,
    min: [0, 'Convenience fee cannot be negative']
  },
  tax: {
    type: Number,
    default: 0,
    min: [0, 'Tax percentage cannot be negative'],
    max: [100, 'Tax percentage cannot exceed 100']
  }
}, { _id: false });

// Showing Times Schema
const showingTimeSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  time: {
    type: String,
    required: [true, 'Time is required'],
    trim: true,
    validate: {
      validator: function(v) {
        // Validates HH:MM format (24-hour)
        return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v);
      },
      message: 'Time must be in HH:MM format (24-hour)'
    }
  },
  hallId: {
    type: String,
    trim: true,
    default: ''
  },
  isAvailable: {
    type: Boolean,
    default: true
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
  hallcode: {
    type: String,
    required: true,
  },
  showingTimes: {
    type: [showingTimeSchema],
    default: []
  },
  pricing: {
    type: pricingSchema,
    required: [true, 'Pricing information is required']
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

// Instance method to get price for specific seat category and hall
movieSchema.methods.getPriceForSeat = function(seatCategory, hallId = null, timeSlot = null) {
  let basePrice = 0;

  // Check if there's a hall-specific override
  if (hallId) {
    const hallOverride = this.pricing.hallOverrides.find(h => h.hallId === hallId);
    if (hallOverride) {
      const categoryPrice = hallOverride.categoryPricing.find(cp => cp.category === seatCategory);
      if (categoryPrice) {
        basePrice = categoryPrice.price;
      }
    }
  }

  // If no hall override found, use base pricing
  if (basePrice === 0) {
    const categoryPrice = this.pricing.basePricing.find(bp => bp.category === seatCategory);
    if (categoryPrice) {
      basePrice = categoryPrice.price;
    }
  }

  // Apply time slot multiplier if provided
  if (timeSlot) {
    const slotPricing = this.pricing.timeSlotPricing.find(ts => ts.slotType === timeSlot);
    if (slotPricing) {
      basePrice *= slotPricing.multiplier;
    }
  }

  // Add convenience fee
  basePrice += this.pricing.convenienceFee;

  // Apply tax
  const taxAmount = (basePrice * this.pricing.tax) / 100;
  const finalPrice = basePrice + taxAmount;

  return {
    basePrice: basePrice - this.pricing.convenienceFee,
    convenienceFee: this.pricing.convenienceFee,
    taxAmount: parseFloat(taxAmount.toFixed(2)),
    finalPrice: parseFloat(finalPrice.toFixed(2)),
    currency: this.pricing.currency
  };
};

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