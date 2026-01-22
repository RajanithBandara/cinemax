// src/dtos/movie.dto.js

class MovieResponseDTO {
  constructor(movie) {
    this.id = movie._id;
    this.title = movie.title;
    this.description = movie.description;
    this.duration = movie.duration;
    this.genre = movie.genre;
    this.language = movie.language;
    this.releaseDate = movie.releaseDate;
    this.rating = movie.rating;
    this.director = movie.director;
    this.cast = movie.cast;
    this.images = movie.images;
    this.videos = movie.videos;
    this.status = movie.status;
    this.hallcode = movie.hallcode;
    this.showingTimes = movie.showingTimes;
    this.pricing = movie.pricing;
    this.isActive = movie.isActive;
    this.createdAt = movie.createdAt;
    this.updatedAt = movie.updatedAt;
    this.primaryPoster = movie.primaryPoster;
  }

  static fromArray(movies) {
    return movies.map(movie => new MovieResponseDTO(movie));
  }
}

class MovieListResponseDTO {
  constructor(movie) {
    this.id = movie._id;
    this.title = movie.title;
    this.duration = movie.duration;
    this.genre = movie.genre;
    this.language = movie.language;
    this.releaseDate = movie.releaseDate;
    this.rating = movie.rating;
    this.status = movie.status;
    this.hallcode = movie.hallcode;
    this.images = movie.images;
    this.primaryPoster = movie.primaryPoster;
    this.createdAt = movie.createdAt;
    // Include base pricing summary for list view
    this.basePricing = movie.pricing?.basePricing || [];
    this.currency = movie.pricing?.currency || 'LKR';
  }

  static fromArray(movies) {
    return movies.map(movie => new MovieListResponseDTO(movie));
  }
}

class PriceCalculationResponseDTO {
  constructor(data) {
    this.movieId = data.movieId;
    this.movieTitle = data.movieTitle;
    this.seatCategory = data.seatCategory;
    this.hallId = data.hallId;
    this.timeSlot = data.timeSlot;
    this.priceBreakdown = data.priceBreakdown;
  }
}

module.exports = {
  MovieResponseDTO,
  MovieListResponseDTO,
  PriceCalculationResponseDTO
};