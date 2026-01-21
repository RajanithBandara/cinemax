// src/controllers/movie.controller.js
const movieService = require('../services/movie.service');
const storageService = require('../services/storage.service');
const { MovieResponseDTO, MovieListResponseDTO, PriceCalculationResponseDTO } = require('../dtos/movie.dto');

class MovieController {
  async createMovie(req, res) {
    try {
      const movie = await movieService.createMovie(req.body);
      const response = new MovieResponseDTO(movie);
      
      res.status(201).json({
        success: true,
        message: 'Movie created successfully',
        data: response
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create movie',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async getAllMovies(req, res) {
    try {
      const { status, genre, language, page, limit } = req.query;
      
      const result = await movieService.getAllMovies({}, {
        status,
        genre,
        language,
        page,
        limit
      });
      
      const movies = MovieListResponseDTO.fromArray(result.movies);
      
      res.status(200).json({
        success: true,
        message: 'Movies retrieved successfully',
        data: movies,
        pagination: result.pagination
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve movies',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async getMovieById(req, res) {
    try {
      const movie = await movieService.getMovieById(req.params.id);
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Movie retrieved successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to retrieve movie',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async updateMovie(req, res) {
    try {
      const movie = await movieService.updateMovie(req.params.id, req.body);
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Movie updated successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to update movie',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async deleteMovie(req, res) {
    try {
      await movieService.deleteMovie(req.params.id);
      
      res.status(200).json({
        success: true,
        message: 'Movie deleted successfully'
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to delete movie',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async updatePricing(req, res) {
    try {
      const movie = await movieService.updatePricing(req.params.id, req.body.pricing);
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Pricing updated successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to update pricing',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async addHallPricingOverride(req, res) {
    try {
      const movie = await movieService.addHallPricingOverride(req.params.id, req.body);
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Hall pricing override added successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to add hall pricing override',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async removeHallPricingOverride(req, res) {
    try {
      const movie = await movieService.removeHallPricingOverride(
        req.params.id,
        req.params.hallId
      );
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Hall pricing override removed successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to remove hall pricing override',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async calculatePrice(req, res) {
    try {
      const { seatCategory, hallId, timeSlot } = req.query;
      
      const result = await movieService.calculatePrice(
        req.params.id,
        seatCategory,
        hallId,
        timeSlot
      );
      
      const response = new PriceCalculationResponseDTO(result);
      
      res.status(200).json({
        success: true,
        message: 'Price calculated successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to calculate price',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async addImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided'
        });
      }

      // Upload to R2
      const uploadResult = await storageService.uploadImage(req.file, 'movies');

      // Add image metadata to movie
      const imageData = {
        url: uploadResult.url,
        key: uploadResult.key,
        type: req.body.type || 'poster', // poster, backdrop, thumbnail, etc.
        isPrimary: req.body.isPrimary === 'true' || false
      };

      const movie = await movieService.addImage(req.params.id, imageData);
      const response = new MovieResponseDTO(movie);

      res.status(200).json({
        success: true,
        message: 'Image added successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to add image',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async deleteImage(req, res) {
    try {
      const movie = await movieService.getMovieById(req.params.id);
      const image = movie.images.id(req.params.imageId);

      if (!image) {
        return res.status(404).json({
          success: false,
          message: 'Image not found'
        });
      }

      // Delete from R2
      if (image.key) {
        await storageService.deleteImage(image.key);
      }

      const updatedMovie = await movieService.deleteImage(
          req.params.id,
          req.params.imageId
      );
      const response = new MovieResponseDTO(updatedMovie);

      res.status(200).json({
        success: true,
        message: 'Image deleted successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to delete image',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async addVideo(req, res) {
    try {
      const movie = await movieService.addVideo(req.params.id, req.body);
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Video added successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to add video',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async deleteVideo(req, res) {
    try {
      const movie = await movieService.deleteVideo(
        req.params.id,
        req.params.videoId
      );
      const response = new MovieResponseDTO(movie);
      
      res.status(200).json({
        success: true,
        message: 'Video deleted successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to delete video',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async searchMovies(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query parameter "q" is required'
        });
      }
      
      const movies = await movieService.searchMovies(q);
      const response = MovieListResponseDTO.fromArray(movies);
      
      res.status(200).json({
        success: true,
        message: 'Search completed successfully',
        data: response,
        count: movies.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Search failed',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async addShowingTime(req, res) {
    try {
      const movie = await movieService.addShowingTime(req.params.id, req.body);
      const response = new MovieResponseDTO(movie);

      res.status(200).json({
        success: true,
        message: 'Showing time added successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to add showing time',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async updateShowingTime(req, res) {
    try {
      const movie = await movieService.updateShowingTime(
        req.params.id,
        req.params.showingTimeId,
        req.body
      );
      const response = new MovieResponseDTO(movie);

      res.status(200).json({
        success: true,
        message: 'Showing time updated successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to update showing time',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async deleteShowingTime(req, res) {
    try {
      const movie = await movieService.deleteShowingTime(
        req.params.id,
        req.params.showingTimeId
      );
      const response = new MovieResponseDTO(movie);

      res.status(200).json({
        success: true,
        message: 'Showing time deleted successfully',
        data: response
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to delete showing time',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async getShowingTimes(req, res) {
    try {
      const showingTimes = await movieService.getShowingTimes(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Showing times retrieved successfully',
        data: showingTimes
      });
    } catch (error) {
      const statusCode = error.message === 'Movie not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to retrieve showing times',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }
}

module.exports = new MovieController();