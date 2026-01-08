// src/routes/movie.routes.js
const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movie.controller');
const {
  createMovieValidator,
  updateMovieValidator,
  addImageValidator,
  addVideoValidator,
  deleteImageValidator,
  deleteVideoValidator,
  mongoIdValidator,
  queryValidator
} = require('../validators/movie.validator');

// Movie CRUD routes
router.post('/', createMovieValidator, movieController.createMovie);
router.get('/', queryValidator, movieController.getAllMovies);
router.get('/search', movieController.searchMovies);
router.get('/:id', mongoIdValidator, movieController.getMovieById);
router.put('/:id', updateMovieValidator, movieController.updateMovie);
router.delete('/:id', mongoIdValidator, movieController.deleteMovie);

// Image management routes
router.post('/:id/images', addImageValidator, movieController.addImage);
router.delete('/:id/images/:imageId', deleteImageValidator, movieController.deleteImage);

// Video management routes
router.post('/:id/videos', addVideoValidator, movieController.addVideo);
router.delete('/:id/videos/:videoId', deleteVideoValidator, movieController.deleteVideo);

module.exports = router;