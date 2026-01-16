// src/validators/movie.validator.js
const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

const imageValidator = () => [
  body('url').isURL().withMessage('Valid image URL is required'),
  body('type').isIn(['poster', 'banner', 'thumbnail', 'gallery']).withMessage('Type must be poster, banner, thumbnail, or gallery'),
  body('isPrimary').optional().isBoolean().withMessage('isPrimary must be a boolean'),
  body('altText').optional().isString().trim()
];

const videoValidator = () => [
  body('url').isURL().withMessage('Valid video URL is required'),
  body('type').isIn(['trailer', 'teaser', 'behind-scenes']).withMessage('Type must be trailer, teaser, or behind-scenes'),
  body('title').notEmpty().trim().withMessage('Video title is required'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 second'),
  body('thumbnailUrl').optional().isURL().withMessage('Valid thumbnail URL is required')
];

const pricingValidator = () => [
  body('pricing').notEmpty().withMessage('Pricing information is required'),
  body('pricing.currency').optional().isString().trim().withMessage('Currency must be a string'),
  body('pricing.basePricing').isArray({ min: 1 }).withMessage('At least one base pricing entry is required'),
  body('pricing.basePricing.*.category').isIn(['REGULAR', 'VIP', 'PREMIUM', 'ACCESSIBLE']).withMessage('Invalid seat category'),
  body('pricing.basePricing.*.price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('pricing.timeSlotPricing').optional().isArray().withMessage('Time slot pricing must be an array'),
  body('pricing.timeSlotPricing.*.slotType').optional().isIn(['WEEKDAY_MATINEE', 'WEEKDAY_EVENING', 'WEEKEND_MATINEE', 'WEEKEND_EVENING', 'HOLIDAY']).withMessage('Invalid time slot type'),
  body('pricing.timeSlotPricing.*.multiplier').optional().isFloat({ min: 0 }).withMessage('Multiplier must be a positive number'),
  body('pricing.hallOverrides').optional().isArray().withMessage('Hall overrides must be an array'),
  body('pricing.hallOverrides.*.hallId').optional().isString().trim().withMessage('Hall ID must be a string'),
  body('pricing.hallOverrides.*.categoryPricing').optional().isArray({ min: 1 }).withMessage('Category pricing required for hall override'),
  body('pricing.hallOverrides.*.categoryPricing.*.category').optional().isIn(['REGULAR', 'VIP', 'PREMIUM', 'ACCESSIBLE']).withMessage('Invalid seat category'),
  body('pricing.hallOverrides.*.categoryPricing.*.price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('pricing.convenienceFee').optional().isFloat({ min: 0 }).withMessage('Convenience fee must be a positive number'),
  body('pricing.tax').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax must be between 0 and 100')
];

const createMovieValidator = [
  body('title')
    .notEmpty().withMessage('Title is required')
    .trim()
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
  
  body('description')
    .notEmpty().withMessage('Description is required')
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  
  body('duration')
    .isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
  
  body('genre')
    .isArray({ min: 1 }).withMessage('At least one genre is required')
    .custom((value) => value.every(g => typeof g === 'string')).withMessage('All genres must be strings'),
  
  body('language')
    .notEmpty().withMessage('Language is required')
    .trim(),
  
  body('releaseDate')
    .isISO8601().withMessage('Valid release date is required'),
  
  body('rating')
    .optional()
    .isFloat({ min: 0, max: 10 }).withMessage('Rating must be between 0 and 10'),
  
  body('director')
    .notEmpty().withMessage('Director name is required')
    .trim(),
  
  body('cast')
    .isArray({ min: 1 }).withMessage('At least one cast member is required')
    .custom((value) => value.every(c => typeof c === 'string')).withMessage('All cast members must be strings'),
  
  body('hallcode')
    .notEmpty().withMessage('Hall code is required')
    .trim(),
  
  ...pricingValidator(),
  
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array'),
  
  body('images.*.url')
    .optional()
    .isURL().withMessage('Valid image URL is required'),
  
  body('images.*.type')
    .optional()
    .isIn(['poster', 'banner', 'thumbnail', 'gallery']).withMessage('Invalid image type'),
  
  body('images.*.isPrimary')
    .optional()
    .isBoolean().withMessage('isPrimary must be a boolean'),
  
  body('videos')
    .optional()
    .isArray().withMessage('Videos must be an array'),
  
  body('videos.*.url')
    .optional()
    .isURL().withMessage('Valid video URL is required'),
  
  body('videos.*.type')
    .optional()
    .isIn(['trailer', 'teaser', 'behind-scenes']).withMessage('Invalid video type'),
  
  body('videos.*.title')
    .optional()
    .notEmpty().withMessage('Video title is required'),
  
  body('videos.*.duration')
    .optional()
    .isInt({ min: 1 }).withMessage('Video duration must be at least 1 second'),
  
  body('status')
    .optional()
    .isIn(['upcoming', 'now-showing', 'ended']).withMessage('Invalid status'),
  
  handleValidationErrors
];

const updateMovieValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  
  body('duration')
    .optional()
    .isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
  
  body('genre')
    .optional()
    .isArray({ min: 1 }).withMessage('At least one genre is required'),
  
  body('language')
    .optional()
    .trim(),
  
  body('releaseDate')
    .optional()
    .isISO8601().withMessage('Valid release date is required'),
  
  body('rating')
    .optional()
    .isFloat({ min: 0, max: 10 }).withMessage('Rating must be between 0 and 10'),
  
  body('director')
    .optional()
    .trim(),
  
  body('cast')
    .optional()
    .isArray({ min: 1 }).withMessage('At least one cast member is required'),
  
  body('hallcode')
    .optional()
    .trim(),
  
  body('status')
    .optional()
    .isIn(['upcoming', 'now-showing', 'ended']).withMessage('Invalid status'),
  
  handleValidationErrors
];

const updatePricingValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  ...pricingValidator(),
  handleValidationErrors
];

const addImageValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  ...imageValidator(),
  handleValidationErrors
];

const addVideoValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  ...videoValidator(),
  handleValidationErrors
];

const deleteImageValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  param('imageId').isMongoId().withMessage('Invalid image ID'),
  handleValidationErrors
];

const deleteVideoValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  param('videoId').isMongoId().withMessage('Invalid video ID'),
  handleValidationErrors
];

const mongoIdValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  handleValidationErrors
];

const queryValidator = [
  query('status').optional().isIn(['upcoming', 'now-showing', 'ended']).withMessage('Invalid status'),
  query('genre').optional().isString().withMessage('Genre must be a string'),
  query('language').optional().isString().withMessage('Language must be a string'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be at least 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

const calculatePriceValidator = [
  param('id').isMongoId().withMessage('Invalid movie ID'),
  query('seatCategory').isIn(['REGULAR', 'VIP', 'PREMIUM', 'ACCESSIBLE']).withMessage('Invalid seat category'),
  query('hallId').optional().isString().trim().withMessage('Hall ID must be a string'),
  query('timeSlot').optional().isIn(['WEEKDAY_MATINEE', 'WEEKDAY_EVENING', 'WEEKEND_MATINEE', 'WEEKEND_EVENING', 'HOLIDAY']).withMessage('Invalid time slot'),
  handleValidationErrors
];

module.exports = {
  createMovieValidator,
  updateMovieValidator,
  updatePricingValidator,
  addImageValidator,
  addVideoValidator,
  deleteImageValidator,
  deleteVideoValidator,
  mongoIdValidator,
  queryValidator,
  calculatePriceValidator
};