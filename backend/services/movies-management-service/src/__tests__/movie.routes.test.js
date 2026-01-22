const request = require('supertest');
const express = require('express');
const movieRoutes = require('../routes/movie.routes');

// Mock movie controller methods if needed
jest.mock('../controllers/movie.controller', () => ({
  createMovie: (req, res) => res.status(201).json({ message: 'Movie created' }),
  getAllMovies: (req, res) => res.status(200).json([{ _id: '1', title: 'Test Movie' }]),
  getMovieById: (req, res) => res.status(200).json({ _id: req.params.id, title: 'Test Movie' }),
  searchMovies: (req, res) => res.status(200).json([]),
  updateMovie: (req, res) => res.status(200).json({ message: 'Movie updated' }),
  deleteMovie: (req, res) => res.status(204).end(),
  updatePricing: (req, res) => res.status(200).json({ message: 'Pricing updated' }),
  addHallPricingOverride: (req, res) => res.status(200).json({ message: 'Override added' }),
  removeHallPricingOverride: (req, res) => res.status(200).json({ message: 'Override removed' }),
  calculatePrice: (req, res) => res.status(200).json({ price: 100 }),
  addImage: (req, res) => res.status(201).json({ message: 'Image added' }),
  deleteImage: (req, res) => res.status(204).end(),
  addVideo: (req, res) => res.status(201).json({ message: 'Video added' }),
  deleteVideo: (req, res) => res.status(204).end(),
  getShowingTimes: (req, res) => res.status(200).json([]),
  addShowingTime: (req, res) => res.status(201).json({ message: 'Showing time added' }),
  updateShowingTime: (req, res) => res.status(200).json({ message: 'Showing time updated' }),
  deleteShowingTime: (req, res) => res.status(204).end(),
}));

const app = express();
app.use(express.json());
app.use('/movies', movieRoutes);

describe('Movie Routes', () => {
  it('GET /movies should return all movies', async () => {
    const res = await request(app).get('/movies');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /movies/:id should return a movie by id', async () => {
    // Use a valid MongoDB ObjectId
    const validId = '507f1f77bcf86cd799439011';
    const res = await request(app).get(`/movies/${validId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('_id', validId);
  });

  it('POST /movies should create a movie', async () => {
    // Provide all required fields for validation
    const movieData = {
      title: 'New Movie',
      description: 'A test movie',
      duration: 120,
      genre: ['Action'],
      language: 'English',
      releaseDate: '2024-01-01',
      director: 'Jane Doe',
      cast: ['Actor 1', 'Actor 2'],
      hallcode: 'HALL123',
      pricing: {
        basePricing: [
          { category: 'REGULAR', price: 10 }
        ]
      }
    };
    const res = await request(app)
      .post('/movies')
      .send(movieData);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('message', 'Movie created');
  });
});
