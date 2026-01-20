// src/services/movie.service.js
const Movie = require('../models/movie.model');

class MovieService {
  async createMovie(movieData) {
    const movie = new Movie(movieData);
    await movie.save();
    return movie;
  }

  async getAllMovies(filters = {}, options = {}) {
    const { status, genre, language, page = 1, limit = 10 } = options;
    
    const query = { isActive: true, ...filters };
    
    if (status) query.status = status;
    if (genre) query.genre = genre;
    if (language) query.language = language;

    const skip = (page - 1) * limit;

    const [movies, total] = await Promise.all([
      Movie.find(query)
        .sort({ releaseDate: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Movie.countDocuments(query)
    ]);

    return {
      movies,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getMovieById(id) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    if (!movie) {
      throw new Error('Movie not found');
    }
    return movie;
  }

  async updateMovie(id, updateData) {
    const movie = await Movie.findOneAndUpdate(
      { _id: id, isActive: true },
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!movie) {
      throw new Error('Movie not found');
    }
    
    return movie;
  }

  async deleteMovie(id) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }
    
    await movie.softDelete();
    return movie;
  }

  async updatePricing(id, pricingData) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    movie.pricing = pricingData;
    await movie.save();
    
    return movie;
  }

  async addHallPricingOverride(id, hallOverrideData) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    // Check if hall override already exists
    const existingIndex = movie.pricing.hallOverrides.findIndex(
      h => h.hallId === hallOverrideData.hallId
    );

    if (existingIndex !== -1) {
      // Update existing override
      movie.pricing.hallOverrides[existingIndex] = hallOverrideData;
    } else {
      // Add new override
      movie.pricing.hallOverrides.push(hallOverrideData);
    }

    await movie.save();
    return movie;
  }

  async removeHallPricingOverride(id, hallId) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    const overrideIndex = movie.pricing.hallOverrides.findIndex(
      h => h.hallId === hallId
    );

    if (overrideIndex === -1) {
      throw new Error('Hall pricing override not found');
    }

    movie.pricing.hallOverrides.splice(overrideIndex, 1);
    await movie.save();
    
    return movie;
  }

  async calculatePrice(id, seatCategory, hallId = null, timeSlot = null) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    const priceBreakdown = movie.getPriceForSeat(seatCategory, hallId, timeSlot);
    
    return {
      movieId: movie._id,
      movieTitle: movie.title,
      seatCategory,
      hallId,
      timeSlot,
      priceBreakdown
    };
  }

  async addImage(id, imageData) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    // If new image is primary, unset other primary images of the same type
    if (imageData.isPrimary) {
      movie.images.forEach(img => {
        if (img.type === imageData.type) {
          img.isPrimary = false;
        }
      });
    }

    movie.images.push(imageData);
    await movie.save();
    
    return movie;
  }

  async deleteImage(movieId, imageId) {
    const movie = await Movie.findOne({ _id: movieId, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    const imageIndex = movie.images.findIndex(
      img => img._id.toString() === imageId
    );

    if (imageIndex === -1) {
      throw new Error('Image not found');
    }

    movie.images.splice(imageIndex, 1);
    await movie.save();
    
    return movie;
  }

  async addVideo(id, videoData) {
    const movie = await Movie.findOne({ _id: id, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    movie.videos.push(videoData);
    await movie.save();
    
    return movie;
  }

  async deleteVideo(movieId, videoId) {
    const movie = await Movie.findOne({ _id: movieId, isActive: true });
    
    if (!movie) {
      throw new Error('Movie not found');
    }

    const videoIndex = movie.videos.findIndex(
      vid => vid._id.toString() === videoId
    );

    if (videoIndex === -1) {
      throw new Error('Video not found');
    }

    movie.videos.splice(videoIndex, 1);
    await movie.save();
    
    return movie;
  }

  async getMoviesByStatus(status) {
    return await Movie.findActive({ status });
  }

  async searchMovies(searchTerm) {
    return await Movie.findActive({
      $or: [
        { title: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } },
        { director: { $regex: searchTerm, $options: 'i' } },
        { cast: { $in: [new RegExp(searchTerm, 'i')] } }
      ]
    });
  }

  async addShowingTime(id, showingTimeData) {
    const movie = await Movie.findOne({ _id: id, isActive: true });

    if (!movie) {
      throw new Error('Movie not found');
    }

    movie.showingTimes.push(showingTimeData);
    await movie.save();

    return movie;
  }

  async updateShowingTime(movieId, showingTimeId, updateData) {
    const movie = await Movie.findOne({ _id: movieId, isActive: true });

    if (!movie) {
      throw new Error('Movie not found');
    }

    const showingTimeIndex = movie.showingTimes.findIndex(
      st => st._id.toString() === showingTimeId
    );

    if (showingTimeIndex === -1) {
      throw new Error('Showing time not found');
    }

    // Update the showing time fields
    Object.keys(updateData).forEach(key => {
      movie.showingTimes[showingTimeIndex][key] = updateData[key];
    });

    await movie.save();

    return movie;
  }

  async deleteShowingTime(movieId, showingTimeId) {
    const movie = await Movie.findOne({ _id: movieId, isActive: true });

    if (!movie) {
      throw new Error('Movie not found');
    }

    const showingTimeIndex = movie.showingTimes.findIndex(
      st => st._id.toString() === showingTimeId
    );

    if (showingTimeIndex === -1) {
      throw new Error('Showing time not found');
    }

    movie.showingTimes.splice(showingTimeIndex, 1);
    await movie.save();

    return movie;
  }

  async getShowingTimes(id) {
    const movie = await Movie.findOne({ _id: id, isActive: true });

    if (!movie) {
      throw new Error('Movie not found');
    }

    return movie.showingTimes;
  }
}

module.exports = new MovieService();