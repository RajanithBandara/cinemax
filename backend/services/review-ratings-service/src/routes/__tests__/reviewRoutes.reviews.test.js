const request = require('supertest');
const express = require('express');

jest.mock('../../controllers/reviewController', () => ({
  createReview: jest.fn((req, res) => res.status(201).json({ id: 'rev1' })),
  getReviewsByMovie: jest.fn((req, res) =>
      res.status(200).json({ movieId: req.params.movieId, count: 0, reviews: [] })
  ),
  // reviewRoute.js uses deleteReview for DELETE /reviews/:movieId
  deleteReview: jest.fn((req, res) =>
      res.status(200).json({ message: 'All reviews for the movie deleted successfully' })
  ),
  deleteUserReview: jest.fn((req, res) =>
      res.status(200).json({ message: 'User review deleted successfully' })
  ),
}));

const reviewRoute = require('../reviewRoute');
const reviewController = require('../../controllers/reviewController');

function makeApp() {
  const app = express();
  app.use(express.json());
  app.use('/', reviewRoute);
  return app;
}

describe('reviewRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /reviews calls createReview', async () => {
    const app = makeApp();

    const res = await request(app)
        .post('/reviews')
        .send({ userId: 'u1', movieId: 'm1', review: 'Nice movie' });

    expect(res.status).toBe(201);
    expect(reviewController.createReview).toHaveBeenCalledTimes(1);
  });

  test('GET /reviews/:movieId calls getReviewsByMovie', async () => {
    const app = makeApp();

    const res = await request(app).get('/reviews/m1');

    expect(res.status).toBe(200);
    expect(res.body.movieId).toBe('m1');
    expect(reviewController.getReviewsByMovie).toHaveBeenCalledTimes(1);
  });

  test('DELETE /reviews/:movieId/user/:userId calls deleteUserReview', async () => {
    const app = makeApp();

    const res = await request(app).delete('/reviews/m1/user/u1');

    expect(res.status).toBe(200);
    expect(res.body.message).toBeDefined();
    expect(reviewController.deleteUserReview).toHaveBeenCalledTimes(1);
  });

  test('DELETE /reviews/:movieId calls deleteReview (delete all reviews for movie)', async () => {
    const app = makeApp();

    const res = await request(app).delete('/reviews/m1');

    expect(res.status).toBe(200);
    expect(res.body.message).toBeDefined();
    expect(reviewController.deleteReview).toHaveBeenCalledTimes(1);
  });
});