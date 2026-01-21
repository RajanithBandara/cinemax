// src/routes/movie.routes.js
const express = require('express');
const upload = require('../middlewares/upload.middleware');
const router = express.Router();
const movieController = require('../controllers/movie.controller');
const {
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
} = require('../validators/movie.validator');

// Movie CRUD routes
router.post('/', createMovieValidator, movieController.createMovie);
router.get('/', queryValidator, movieController.getAllMovies);
router.get('/search', movieController.searchMovies);
router.get('/:id', mongoIdValidator, movieController.getMovieById);
router.put('/:id', updateMovieValidator, movieController.updateMovie);
router.delete('/:id', mongoIdValidator, movieController.deleteMovie);

// Pricing routes
router.put('/:id/pricing', updatePricingValidator, movieController.updatePricing);
router.post('/:id/pricing/hall-override', mongoIdValidator, movieController.addHallPricingOverride);
router.delete('/:id/pricing/hall-override/:hallId', mongoIdValidator, movieController.removeHallPricingOverride);
router.get('/:id/pricing/calculate', calculatePriceValidator, movieController.calculatePrice);

// Image management routes
router.post('/:id/images', upload.single('image'), movieController.addImage);
router.delete('/:id/images/:imageId', deleteImageValidator, movieController.deleteImage);

// Video management routes
router.post('/:id/videos', addVideoValidator, movieController.addVideo);
router.delete('/:id/videos/:videoId', deleteVideoValidator, movieController.deleteVideo);

// Showing times routes
router.get('/:id/showing-times', mongoIdValidator, movieController.getShowingTimes);
router.post('/:id/showing-times', mongoIdValidator, movieController.addShowingTime);
router.put('/:id/showing-times/:showingTimeId', mongoIdValidator, movieController.updateShowingTime);
router.delete('/:id/showing-times/:showingTimeId', mongoIdValidator, movieController.deleteShowingTime);


module.exports = router;