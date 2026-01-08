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
    this.primaryPoster = movie.primaryPoster;
    this.createdAt = movie.createdAt;
  }

  static fromArray(movies) {
    return movies.map(movie => new MovieListResponseDTO(movie));
  }
}

module.exports = {
  MovieResponseDTO,
  MovieListResponseDTO
};