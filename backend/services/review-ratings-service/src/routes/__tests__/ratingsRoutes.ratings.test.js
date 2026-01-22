const request = require('supertest');
const express = require('express');

jest.mock('../../controllers/ratingsController', () => ({
  createRating: jest.fn((req, res) => res.status(201).json({ id: 'r1' })),
  getRatingsByMovie: jest.fn((req, res) =>
      res.status(200).json({ movieId: req.params.movieId, count: 0, averageRating: 0, ratings: [] })
  ),
  deleteUserRating: jest.fn((req, res) => res.status(200).json({ message: 'User rating deleted successfully' })),
  deleteAllRatingsByMovie: jest.fn((req, res) =>
      res.status(200).json({ message: 'All ratings for the movie deleted successfully' })
  ),
}));

const ratingsRoute = require('../ratingsRoute');
const ratingsController = require('../../controllers/ratingsController');

function makeApp() {
  const app = express();
  app.use(express.json());
  app.use('/', ratingsRoute);
  return app;
}

describe('ratingsRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /ratings calls createRating', async () => {
    const app = makeApp();

    const res = await request(app)
        .post('/ratings')
        .send({ userId: 'u1', movieId: 'm1', rating: 5 });

    expect(res.status).toBe(201);
    expect(ratingsController.createRating).toHaveBeenCalledTimes(1);
  });

  test('GET /ratings/movie/:movieId calls getRatingsByMovie', async () => {
    const app = makeApp();

    const res = await request(app).get('/ratings/movie/m1');

    expect(res.status).toBe(200);
    expect(res.body.movieId).toBe('m1');
    expect(ratingsController.getRatingsByMovie).toHaveBeenCalledTimes(1);
  });

  test('DELETE /ratings/movie/:movieId/user/:userId calls deleteUserRating', async () => {
    const app = makeApp();

    const res = await request(app).delete('/ratings/movie/m1/user/u1');

    expect(res.status).toBe(200);
    expect(res.body.message).toBeDefined();
    expect(ratingsController.deleteUserRating).toHaveBeenCalledTimes(1);
  });

  test('DELETE /ratings/movie/:movieId calls deleteAllRatingsByMovie', async () => {
    const app = makeApp();

    const res = await request(app).delete('/ratings/movie/m1');

    expect(res.status).toBe(200);
    expect(res.body.message).toBeDefined();
    expect(ratingsController.deleteAllRatingsByMovie).toHaveBeenCalledTimes(1);
  });
});